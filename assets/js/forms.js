/* Auth and contact forms. All calls go to the site backend (/api/*), which talks to Supabase Auth
   server-side and stores the session in httpOnly cookies. No token ever touches JavaScript. */
(function () {
  'use strict';
  var PF = window.PF;
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function $(s, r) { return (r || document).querySelector(s); }

  function validate(form, rules) {
    var ok = true, first = null;
    Object.keys(rules).forEach(function (name) {
      var msg = rules[name](form.elements[name]);
      PF.fieldError(form, name, msg || '');
      if (msg) { ok = false; if (!first) first = form.elements[name]; }
    });
    if (first && first.focus) first.focus();
    return ok;
  }
  var req = function (label) { return function (i) { return i.value.trim() ? '' : label + ' is required.'; }; };
  var email = function (i) { var v = i.value.trim(); return !v ? 'Email is required.' : EMAIL.test(v) ? '' : 'Enter a valid email address, like name@studio.com.'; };
  var newPw = function (i) { return i.value.length < 10 ? 'Use at least 10 characters.' : i.value.length > 128 ? 'Use 128 characters or fewer.' : ''; };

  function submit(form, path, body, onOk, label) {
    var btn = form.querySelector('[type=submit]');
    PF.formAlert(form, null); PF.busy(btn, true, label);
    body.turnstile = PF.turnstileToken(form);
    return PF.api(path, { method: 'POST', body: body })
      .then(function (r) { PF.busy(btn, false); onOk(r); })
      .catch(function (err) {
        PF.busy(btn, false); PF.resetTurnstile();
        if (err.data && err.data.error && err.data.error.fields) {
          Object.keys(err.data.error.fields).forEach(function (k) { PF.fieldError(form, k, err.data.error.fields[k]); });
        }
        PF.formAlert(form, err.status === 429 ? 'Too many attempts. Please wait a minute and try again.' : err.message);
      });
  }

  var forms = {
    signin: function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!validate(form, { email: email, password: req('Password') })) return;
        submit(form, '/api/auth/signin', { email: form.email.value.trim(), password: form.password.value }, function () {
          location.href = PF.safeNext() || '/account';
        }, 'Signing in').then(function () {
          var a = form.querySelector('[data-form-alert]');
          if (a && !a.hidden && /confirm/i.test(a.textContent)) {
            var link = document.createElement('a'); link.href = '/verify-email?email=' + encodeURIComponent(form.email.value.trim()); link.textContent = ' Resend the confirmation email.'; link.className = 'g'; a.lastChild.appendChild(link);
          }
        });
      });
    },
    signup: function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!validate(form, { email: email, password: newPw, acceptTerms: function (i) { return i.checked ? '' : 'Please confirm your age and accept the Terms of Use to create an account.'; } })) return;
        var em = form.email.value.trim();
        submit(form, '/api/auth/signup', { email: em, password: form.password.value, displayName: form.displayName.value.trim(), acceptTerms: true, next: PF.safeNext() }, function (r) {
          if (r && r.signedIn) location.href = PF.safeNext() || '/account';
          else location.href = '/verify-email?email=' + encodeURIComponent(em);
        }, 'Creating account');
      });
    },
    forgot: function (form) {
      function send() {
        return submit(form, '/api/auth/forgot', { email: form.email.value.trim() }, function () {
          $('[data-ask]').hidden = true; $('[data-sent]').hidden = false; $('[data-sent-email]').textContent = form.email.value.trim();
        }, 'Sending');
      }
      form.addEventListener('submit', function (e) { e.preventDefault(); if (validate(form, { email: email })) send(); });
      var again = $('[data-resend]'); if (again) again.addEventListener('click', function () { send().then(function () { PF.toast('We sent the link again.'); }); });
    },
    reset: function (form) {
      PF.session().then(function (u) { if (!u) { $('[data-reset-form]').hidden = true; $('[data-reset-invalid]').hidden = false; } });
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!validate(form, { password: newPw, password2: function (i) { return i.value === form.password.value ? '' : 'The two passwords don’t match.'; } })) return;
        submit(form, '/api/auth/update-password', { password: form.password.value }, function () {
          location.href = '/account?updated=password';
        }, 'Saving');
      });
    }
  };
  document.querySelectorAll('[data-form]').forEach(function (f) { var k = f.getAttribute('data-form'); if (forms[k]) forms[k](f); });

  // Email confirmation pending page
  var ver = $('[data-verify]');
  if (ver) {
    var em = new URLSearchParams(location.search).get('email');
    if (em && EMAIL.test(em)) $('[data-verify-email]').textContent = em;
    $('[data-resend-confirm]').addEventListener('click', function (e) {
      var btn = e.currentTarget;
      if (!em) { location.href = '/signin'; return; }
      PF.busy(btn, true, 'Sending');
      PF.api('/api/auth/resend', { method: 'POST', body: { email: em } })
        .then(function () { PF.busy(btn, false); PF.formAlert(ver, 'A new confirmation email is on its way.', 'ok'); })
        .catch(function (err) { PF.busy(btn, false); PF.formAlert(ver, err.status === 429 ? 'Please wait a minute before asking again.' : err.message); });
    });
  }

  // Link callback (email confirmation, password recovery, email change)
  var cb = $('[data-callback]');
  if (cb) {
    var q = new URLSearchParams(location.search);
    var hp = new URLSearchParams(location.hash.slice(1));
    var hashErr = hp.get('error_description') || q.get('error_description');
    var show = function (which) { ['loading', 'ok', 'error'].forEach(function (k) { $('[data-cb-' + k + ']').hidden = k !== which; }); };
    // Where to go next comes from our server; only a path of this site is followed. The signed-in
    // address is shown, so someone sent a link to another person's account notices it.
    var done = function (r) {
      if (r && typeof r.next === 'string' && /^\/(?!\/)[\w\-\/?=&.]*$/.test(r.next) && r.next !== '/auth/callback') { location.replace(r.next); return; }
      if (r && r.email) { $('[data-cb-email]').textContent = r.email; $('[data-cb-who]').hidden = false; }
      show('ok');
    };
    var signout = $('[data-cb-signout]');
    if (signout) signout.addEventListener('click', function (e) { e.preventDefault(); PF.api('/api/auth/signout', { method: 'POST', body: {} }).finally(function () { location.href = '/signin'; }); });
    if (hashErr) { $('[data-cb-error-msg]').textContent = String(hashErr).slice(0, 160); show('error'); }
    else if (hp.get('access_token') && hp.get('refresh_token')) {
      // Link from Supabase's default e-mail template: tokens in the fragment. They are handed to the
      // server once (it verifies them and keeps them in httpOnly cookies) and wiped from the address bar.
      var body = { access_token: hp.get('access_token'), refresh_token: hp.get('refresh_token'), expires_in: hp.get('expires_in') || undefined };
      if (hp.get('type')) body.type = hp.get('type');
      history.replaceState(null, '', '/auth/callback');
      PF.api('/api/auth/adopt', { method: 'POST', body: body })
        .then(done)
        .catch(function (err) { $('[data-cb-error-msg]').textContent = err.message; show('error'); });
    }
    else if (q.get('token_hash') && q.get('type')) {
      PF.api('/api/auth/verify', { method: 'POST', body: { token_hash: q.get('token_hash'), type: q.get('type') } })
        .then(function (r) { history.replaceState(null, '', '/auth/callback'); done(r); })
        .catch(function (err) { $('[data-cb-error-msg]').textContent = err.message; show('error'); });
    } else show('error');
  }

  // Contact form
  var cf = $('[data-contact-form]');
  if (cf) {
    PF.session().then(function (u) { if (u && !cf.email.value) cf.email.value = u.email; if (u && u.display_name && !cf.name.value) cf.name.value = u.display_name; });
    cf.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate(cf, { name: req('Name'), email: email, message: function (i) { return i.value.trim().length < 10 ? 'Please write at least a sentence (10 characters).' : ''; } })) return;
      submit(cf, '/api/contact', { name: cf.name.value.trim(), email: cf.email.value.trim(), topic: cf.topic.value, message: cf.message.value.trim(), company: cf.company.value }, function () {
        cf.hidden = true; $('[data-contact-done]').hidden = false; $('[data-contact-done]').querySelector('h2').focus && $('[data-contact-done] h2').setAttribute('tabindex', '-1'); $('[data-contact-done] h2').focus();
      }, 'Sending');
    });
  }
})();
