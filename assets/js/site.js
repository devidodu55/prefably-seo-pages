/* Prefably — shared client script (no framework, no third-party code).
   - Resolves the signed-in state from the site backend (httpOnly cookies, never tokens in JS)
   - Guards protected / guest-only pages
   - Mobile menu, toasts, password helpers, Turnstile loader, small API helper */
(function () {
  'use strict';
  var html = document.documentElement;

  function api(path, opts) {
    opts = opts || {};
    var init = { method: opts.method || 'GET', credentials: 'same-origin', headers: { 'Accept': 'application/json' } };
    if (opts.body !== undefined) { init.headers['Content-Type'] = 'application/json'; init.body = JSON.stringify(opts.body); }
    return fetch(path, init).then(function (r) {
      return r.text().then(function (t) {
        var data = null; try { data = t ? JSON.parse(t) : null; } catch (e) { data = null; }
        if (!r.ok) { var err = new Error((data && data.error && data.error.message) || 'Something went wrong. Please try again.'); err.status = r.status; err.code = data && data.error && data.error.code; err.data = data; throw err; }
        return data;
      });
    });
  }

  var toastT;
  function toast(msg) {
    var el = document.querySelector('[data-toast]'); if (!el) return;
    el.textContent = msg; el.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { el.classList.remove('show'); }, 4200);
  }

  function initials(user) {
    var n = (user && (user.display_name || user.email)) || 'P';
    return n.trim().charAt(0).toUpperCase();
  }

  var sessionPromise = api('/api/session').then(function (d) { return d && d.user ? d.user : null; }).catch(function () { return null; });

  sessionPromise.then(function (user) {
    html.setAttribute('data-auth', user ? 'in' : 'out');
    if (user) document.querySelectorAll('[data-user-initial]').forEach(function (e) { e.textContent = initials(user); });
    var here = location.pathname + location.search;
    if (!user && html.getAttribute('data-protected') === 'true') {
      location.replace('/signin?next=' + encodeURIComponent(here));
    } else if (user && html.getAttribute('data-guest-only') === 'true') {
      location.replace(safeNext() || '/account');
    }
  });

  function safeNext() {
    var n = new URLSearchParams(location.search).get('next');
    return n && /^\/(?!\/)[\w\-\/?=&#.%]*$/.test(n) ? n : null;
  }

  // Mobile menu
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-menu]');
    var m = document.getElementById('mnav');
    if (b && m) { var open = !m.classList.contains('open'); m.classList.toggle('open', open); b.setAttribute('aria-expanded', String(open)); b.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); return; }
    if (m && m.classList.contains('open') && !e.target.closest('#mnav')) { m.classList.remove('open'); var mb = document.querySelector('[data-menu]'); if (mb) { mb.setAttribute('aria-expanded', 'false'); mb.setAttribute('aria-label', 'Open menu'); } }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { var m = document.getElementById('mnav'); if (m && m.classList.contains('open')) { m.classList.remove('open'); var b = document.querySelector('[data-menu]'); if (b) { b.setAttribute('aria-expanded', 'false'); b.focus(); } } }
  });


  // Generic accordions (each item independent)
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-accordion] .faq'); if (!b) return;
    var open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(open));
    var sign = b.querySelector('[aria-hidden]'); if (sign) sign.textContent = open ? '\u2212' : '+';
    var p = document.getElementById(b.getAttribute('aria-controls')); if (p) p.hidden = !open;
  });

  // Password show/hide + strength meter
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-pw-toggle]'); if (!t) return;
    var inp = document.getElementById(t.getAttribute('data-pw-toggle'));
    var show = inp.type === 'password'; inp.type = show ? 'text' : 'password';
    t.textContent = show ? 'Hide' : 'Show'; t.setAttribute('aria-pressed', String(show));
  });
  function strength(v) {
    var s = 0; if (v.length >= 10) s++; if (/[a-z]/.test(v) && /[A-Z]/.test(v)) s++; if (/\d/.test(v)) s++; if (/[^A-Za-z0-9]/.test(v) || v.length >= 16) s++;
    return v ? Math.max(1, s) : 0;
  }
  document.addEventListener('input', function (e) {
    var inp = e.target; if (!inp.matches || !inp.matches('[data-pw-meter]')) return;
    var m = document.getElementById(inp.getAttribute('data-pw-meter')); if (!m) return;
    var s = strength(inp.value); m.setAttribute('data-s', String(s));
    var lbl = document.getElementById(inp.getAttribute('data-pw-meter') + '-label');
    if (lbl) lbl.textContent = ['Use at least 10 characters.', 'Weak password', 'Fair password', 'Good password', 'Strong password'][s];
  });

  // Field errors
  function fieldError(form, name, msg) {
    var inp = form.querySelector('[name="' + name + '"]'); var box = form.querySelector('[data-err-for="' + name + '"]');
    if (inp) inp.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (box) { box.textContent = msg || ''; box.classList.toggle('show', !!msg); }
  }
  function formAlert(form, msg, kind) {
    var a = form.querySelector('[data-form-alert]') || document.querySelector('[data-form-alert]'); if (!a) return;
    if (!msg) { a.hidden = true; return; }
    a.hidden = false; a.className = 'alert ' + (kind || 'bad');
    a.innerHTML = ''; var sq = document.createElement('span'); sq.className = 'sq'; sq.setAttribute('aria-hidden', 'true');
    var t = document.createElement('span'); t.textContent = msg; a.appendChild(sq); a.appendChild(t);
    a.setAttribute('role', kind === 'ok' ? 'status' : 'alert');
  }
  function busy(btn, on, label) {
    if (!btn) return;
    if (on) { btn.dataset.label = btn.innerHTML; btn.disabled = true; btn.setAttribute('aria-busy', 'true'); btn.innerHTML = '<span class="spin" aria-hidden="true"></span>' + (label || 'Please wait'); }
    else { btn.disabled = false; btn.removeAttribute('aria-busy'); if (btn.dataset.label) btn.innerHTML = btn.dataset.label; }
  }

  // Turnstile (loaded only when the backend says it is enabled and the page has a widget slot)
  var cfgPromise = api('/api/config').catch(function () { return {}; });
  function mountTurnstile() {
    var slots = document.querySelectorAll('[data-turnstile]'); if (!slots.length) return;
    cfgPromise.then(function (cfg) {
      if (!cfg || !cfg.turnstileSiteKey) { slots.forEach(function (s) { s.remove(); }); return; }
      window.pfTurnstileReady = function () {
        slots.forEach(function (s) { window.turnstile.render(s, { sitekey: cfg.turnstileSiteKey, theme: 'dark', 'response-field-name': 'turnstile' }); });
      };
      var sc = document.createElement('script');
      sc.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?onload=pfTurnstileReady&render=explicit'; sc.async = true; document.head.appendChild(sc);
    });
  }
  function turnstileToken(form) { var i = form.querySelector('[name="turnstile"]'); return i ? i.value : ''; }
  function resetTurnstile() { if (window.turnstile) try { window.turnstile.reset(); } catch (e) {} }
  document.addEventListener('DOMContentLoaded', mountTurnstile);

  // Comptes créés avec Google dans l'application : ce site demande un mot de passe, l'explication n'est montrée que si Google est actif.
  document.addEventListener('DOMContentLoaded', function () {
    var hints = document.querySelectorAll('[data-google-hint]'); if (!hints.length) return;
    cfgPromise.then(function (cfg) { hints.forEach(function (el) { el.hidden = !(cfg && cfg.googleLogin); }); });
  });

  // « Open the Windows app » (liens marqués data-open-app ; « Open Prefably » est un lien simple vers le navigateur) : ouvre l'application Windows déjà installée (prefably://open, voir
  // desktop/lib/deep-link.js). Hors Windows, le lien garde son rôle d'origine (page de téléchargement). Si rien ne s'ouvre,
  // un message l'explique, sans quitter la page : le navigateur peut encore attendre la réponse de l'utilisateur.
  document.addEventListener('click', function (e) {
    var link = e.target && e.target.closest ? e.target.closest('a[data-open-app]') : null;
    if (!link) return;
    var ua = navigator.userAgent || '';
    if (!/Windows/.test(ua) || /Mobile/.test(ua)) return;
    e.preventDefault();
    var away = false;
    function leave() { away = true; }
    window.addEventListener('blur', leave, { once: true });
    document.addEventListener('visibilitychange', leave, { once: true });
    window.location.href = 'prefably://open?path=' + encodeURIComponent('/');
    setTimeout(function () {
      window.removeEventListener('blur', leave);
      document.removeEventListener('visibilitychange', leave);
      if (!away) toast('Nothing opened? Accept your browser\u2019s prompt, or install the Windows app from the Download page.');
    }, 2500);
  });

  window.PF = { api: api, toast: toast, session: function () { return sessionPromise; }, config: function () { return cfgPromise; }, fieldError: fieldError, formAlert: formAlert, busy: busy, safeNext: safeNext, turnstileToken: turnstileToken, resetTurnstile: resetTurnstile, initials: initials };
})();
