/* Account area. Reads everything from the site backend, which uses the signed-in user's own
   Supabase session (RLS applies). Stripe actions open Stripe-hosted pages (Checkout / Customer Portal). */
(function () {
  'use strict';
  var PF = window.PF;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function set(k, v) { $$('[data-a="' + k + '"]').forEach(function (e) { e.textContent = v; }); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var nf = new Intl.NumberFormat('en-GB');
  function n(x) { return nf.format(x || 0); }
  function d(iso) { return iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'; }
  function money(cents, cur) { return new Intl.NumberFormat('en-IE', { style: 'currency', currency: (cur || 'eur').toUpperCase() }).format((cents || 0) / 100); }
  function pageAlert(msg, kind) { var a = $('[data-page-alert]'); a.hidden = !msg; if (msg) { a.className = 'alert ' + (kind || 'ok'); a.innerHTML = '<span class="sq" aria-hidden="true"></span><span></span>'; a.lastChild.textContent = msg; a.setAttribute('role', 'status'); } }
  var state = null;

  // Dialog open/close helpers
  document.addEventListener('click', function (e) {
    var o = e.target.closest('[data-open]'); if (o) { var dl = document.getElementById(o.getAttribute('data-open')); PF.formAlert(dl.querySelector('form') || dl.querySelector('.dlg'), null); dl.showModal(); return; }
    var c = e.target.closest('[data-close]'); if (c) c.closest('dialog').close();
  });

  // Section nav highlight
  var navLinks = $$('[data-acct-nav] a');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) navLinks.forEach(function (a) { var on = a.getAttribute('href') === '#' + x.target.id; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); }); }, { rootMargin: '-100px 0px -60% 0px' });
    ['overview', 'profile', 'billing', 'credits', 'security'].forEach(function (id) { io.observe(document.getElementById(id)); });
  }

  // Query-string notices (after password reset, after checkout…)
  var q = new URLSearchParams(location.search);
  if (q.get('updated') === 'password') pageAlert('Your password has been updated.');
  if (q.get('email') === 'changed') pageAlert('Your new email address is confirmed.');

  function portal(flow) {
    return PF.api('/api/billing/portal', { method: 'POST', body: { flow: flow || 'manage' } }).then(function (r) { location.href = r.url; }).catch(function (err) { PF.toast(err.message); });
  }

  function renderPlan(s) {
    var p = s.plan, c = s.credits;
    set('name', s.user.display_name || s.user.email.split('@')[0]);
    set('first', (s.user.display_name || s.user.email.split('@')[0]).split(' ')[0]);
    set('email', s.user.email);
    set('plan', p.name); set('plan-big', p.name);
    set('total', n(c.total));
    set('monthly', n(c.monthly_remaining) + ' / ' + n(c.monthly_allowance));
    set('lose-credits', n(c.total) + ' unused credits');
    var used = Math.max(0, c.monthly_allowance - c.monthly_remaining);
    var pct = c.monthly_allowance ? Math.round(used / c.monthly_allowance * 100) : 0;
    set('used-label', n(used) + ' of ' + n(c.monthly_allowance));
    var bar = $('[data-a="bar"]'); bar.setAttribute('aria-valuenow', String(pct)); bar.firstElementChild.style.width = pct + '%';
    $('#p-name').value = s.user.display_name || ''; $('#p-email').value = s.user.email;

    var st = $('[data-a="status"]'), detail = '', actions = $('[data-a="plan-actions"]'), alert = $('[data-billing-alert]');
    alert.hidden = true; st.className = 'status';
    if (p.key === 'free') {
      st.textContent = 'Active'; st.classList.add('off');
      set('renew-label', 'Credits refill on'); set('renew', d(c.period_end));
      detail = n(c.monthly_allowance) + ' credits per month. Upgrade for more credits, 3D HD and higher limits.';
      actions.innerHTML = '<a href="/pricing" class="btn">Upgrade</a>';
    } else {
      var per = p.period === 'yearly' ? 'yearly' : 'monthly';
      if (p.status === 'past_due') {
        st.textContent = 'Payment failed'; st.classList.add('warn');
        alert.hidden = false; alert.className = 'alert bad';
        alert.innerHTML = '<span class="sq" aria-hidden="true"></span><span>Your last payment didn’t go through. Update your payment method before <b>' + esc(d(p.grace_until)) + '</b> to keep your ' + esc(p.name) + ' plan. After that date, your account moves to the Free plan. Your assets are kept.</span>';
      } else if (p.cancel_at_period_end) {
        st.textContent = 'Ends ' + d(p.current_period_end); st.classList.add('warn');
      } else st.textContent = 'Active';
      set('renew-label', p.cancel_at_period_end ? 'Ends on' : 'Renews on'); set('renew', d(p.current_period_end));
      detail = n(c.monthly_allowance) + ' credits per month · billed ' + per + '. ' + (p.cancel_at_period_end ? 'Your plan stays active until ' + d(p.current_period_end) + ', then moves to Free.' : 'Next renewal on ' + d(p.current_period_end) + '.');
      actions.innerHTML = (p.status === 'past_due' ? '<button type="button" class="btn" data-portal="payment">Update payment method</button>' : '') +
        (p.cancel_at_period_end ? '<button type="button" class="btn" data-resume>Resume subscription</button>' : '<button type="button" class="btn ghost" data-portal="update">Change plan</button>') +
        '<button type="button" class="btn ghost" data-portal="manage">Manage billing</button>' +
        (p.cancel_at_period_end ? '' : '<button type="button" class="btn ghost" data-portal="cancel">Cancel your contract</button>');
    }
    $('[data-a="plan-detail"]').textContent = detail;

    var packs = s.packs || [];
    var ph = '<dl class="kv" style="margin:0"><div><dt>Monthly credits</dt><dd>' + n(c.monthly_remaining) + '</dd></div><div><dt>Pack credits</dt><dd>' + n(c.packs_remaining) + '</dd></div><div><dt>Total available</dt><dd class="g">' + n(c.total) + '</dd></div></dl>';
    if (packs.length) {
      ph += '<div class="table-wrap" style="margin:16px 0 0"><table><thead><tr><th scope="col">Pack</th><th scope="col">Bought</th><th scope="col" class="num-c">Left</th><th scope="col">Expires</th></tr></thead><tbody>' +
        packs.map(function (k) { return '<tr><td>' + n(k.credits_total) + ' credits</td><td>' + d(k.purchased_at) + '</td><td class="num-c">' + n(k.remaining) + '</td><td>' + d(k.expires_at) + '</td></tr>'; }).join('') + '</tbody></table></div>';
    }
    $('[data-packs]').innerHTML = ph;
  }

  var cursor = null;
  function loadHistory(more) {
    var tb = $('[data-history]');
    return PF.api('/api/account/credits/history' + (more && cursor ? '?cursor=' + encodeURIComponent(cursor) : '')).then(function (r) {
      var rows = (r.items || []).map(function (it) {
        var pos = it.amount > 0;
        return '<tr><td style="white-space:nowrap">' + esc(d(it.at)) + '</td><td>' + esc(it.label) + '</td><td class="num-c' + (pos ? ' g' : '') + '">' + (pos ? '+' : '−') + n(Math.abs(it.amount)) + '</td></tr>';
      }).join('');
      if (!more) tb.innerHTML = rows || '<tr><td colspan="3"><div class="empty" style="border:0"><div class="pix">No activity yet</div>Your credit grants and AI tasks will appear here.</div></td></tr>';
      else tb.insertAdjacentHTML('beforeend', rows);
      cursor = r.next || null; $('[data-more]').hidden = !cursor;
    }).catch(function () { tb.innerHTML = '<tr><td colspan="3"><div class="empty" style="border:0"><div class="pix">Couldn’t load history</div><button type="button" class="btn-link" data-retry-history>Try again</button></div></td></tr>'; });
  }
  $('[data-more]').addEventListener('click', function () { loadHistory(true); });

  function loadInvoices() {
    var box = $('[data-invoices] tbody');
    return PF.api('/api/billing/invoices').then(function (r) {
      var items = r.items || [];
      if (!items.length) { box.innerHTML = '<tr><td colspan="5"><div class="empty" style="border:0"><div class="pix">No purchases yet</div>Subscriptions and credit packs you buy will appear here with their invoices.</div></td></tr>'; return; }
      box.innerHTML = items.map(function (it) {
        var links = [];
        var https = function (u) { return typeof u === 'string' && /^https:\/\//.test(u); };
        if (!https(it.invoice_url)) it.invoice_url = null;
        if (!https(it.pdf_url)) it.pdf_url = null;
        if (it.invoice_url) links.push('<a href="' + esc(it.invoice_url) + '" class="g" rel="noopener" target="_blank">View<span class="sr-only"> invoice from ' + esc(d(it.date)) + '</span></a>');
        if (it.pdf_url) links.push('<a href="' + esc(it.pdf_url) + '" class="g" rel="noopener">PDF</a>');
        if (it.refundable_pack_id) links.push('<button type="button" class="btn-link" data-refund="' + esc(it.refundable_pack_id) + '" data-refund-until="' + esc(it.refundable_until || '') + '">Withdraw</button>');
        return '<tr><td style="white-space:nowrap">' + esc(d(it.date)) + '</td><td>' + esc(it.description) + '</td><td class="num-c">' + esc(money(it.amount, it.currency)) + '</td><td><span class="status' + (it.status === 'paid' ? '' : ' off') + '">' + esc(it.status_label || it.status) + '</span></td><td style="white-space:nowrap;display:flex;gap:14px">' + links.join('') + '</td></tr>';
      }).join('');
    }).catch(function () { box.innerHTML = '<tr><td colspan="5"><div class="empty" style="border:0"><div class="pix">Couldn’t load invoices</div>Please refresh the page in a moment.</div></td></tr>'; });
  }

  function load() {
    return PF.api('/api/account').then(function (s) { state = s; renderPlan(s); }).catch(function (err) {
      if (err.status === 401) location.replace('/signin?next=/account');
      else pageAlert('We couldn’t load your account. Please refresh the page.', 'bad');
    });
  }

  document.addEventListener('click', function (e) {
    var p = e.target.closest('[data-portal]'); if (p) { PF.busy(p, true, 'Opening'); portal(p.getAttribute('data-portal')).then(function () { PF.busy(p, false); }); return; }
    var rs = e.target.closest('[data-resume]');
    if (rs) { PF.busy(rs, true, 'Resuming'); PF.api('/api/billing/resume', { method: 'POST', body: {} }).then(function () { pageAlert('Your subscription will renew as usual.'); return load(); }).catch(function (err) { PF.busy(rs, false); PF.toast(err.message); }); return; }
    if (e.target.closest('[data-retry-history]')) { loadHistory(false); return; }
    var r = e.target.closest('[data-refund]');
    if (r) { var dl = $('#refund-dlg'); dl.dataset.pack = r.getAttribute('data-refund'); $('[data-refund-text]', dl).textContent = 'The pack will be removed from your account and refunded in full to your original payment method. You can withdraw until ' + d(r.getAttribute('data-refund-until')) + ', as long as no credit from the pack has been used.'; PF.formAlert($('.dlg', dl), null); dl.showModal(); }
  });
  $('[data-refund-confirm]').addEventListener('click', function (e) {
    var dl = $('#refund-dlg'), btn = e.currentTarget; PF.busy(btn, true, 'Processing');
    PF.api('/api/billing/refund-pack', { method: 'POST', body: { packId: dl.dataset.pack } })
      .then(function () { PF.busy(btn, false); dl.close(); pageAlert('Withdrawal confirmed. Your refund is on its way and a confirmation email has been sent.'); load(); loadInvoices(); loadHistory(false); })
      .catch(function (err) { PF.busy(btn, false); PF.formAlert($('.dlg', dl), err.message); });
  });

  // Profile
  var pf = $('[data-profile-form]');
  pf.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = pf.displayName.value.trim();
    if (!v) return PF.fieldError(pf, 'displayName', 'Display name can’t be empty.');
    PF.fieldError(pf, 'displayName', ''); var btn = pf.querySelector('[type=submit]'); PF.busy(btn, true, 'Saving');
    PF.api('/api/account/profile', { method: 'PATCH', body: { displayName: v } }).then(function () {
      PF.busy(btn, false); PF.toast('Profile saved.'); set('name', v); set('first', v.split(' ')[0]); $$('[data-user-initial]').forEach(function (x) { x.textContent = v.charAt(0).toUpperCase(); });
    }).catch(function (err) { PF.busy(btn, false); PF.formAlert(pf, err.message); });
  });

  // Email change
  var ef = $('[data-email-form]');
  ef.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = ef.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return PF.fieldError(ef, 'email', 'Enter a valid email address.');
    PF.fieldError(ef, 'email', '');
    if (!ef.password.value) return PF.fieldError(ef, 'password', 'Enter your current password.');
    PF.fieldError(ef, 'password', ''); var btn = ef.querySelector('[type=submit]'); PF.busy(btn, true, 'Sending');
    PF.api('/api/auth/change-email', { method: 'POST', body: { email: v, password: ef.password.value } }).then(function () {
      PF.busy(btn, false); ef.password.value = ''; $('#email-dlg').close(); pageAlert('Check ' + v + ' and click the link to confirm your new address.');
    }).catch(function (err) { PF.busy(btn, false); if (err.code === 'invalid_credentials') PF.fieldError(ef, 'password', 'This password is not correct.'); else PF.formAlert(ef, err.message); });
  });

  // Password
  var pw = $('[data-password-form]');
  pw.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = false;
    if (!pw.current.value) { PF.fieldError(pw, 'current', 'Enter your current password.'); bad = true; } else PF.fieldError(pw, 'current', '');
    if (pw.password.value.length < 10) { PF.fieldError(pw, 'password', 'Use at least 10 characters.'); bad = true; } else PF.fieldError(pw, 'password', '');
    if (bad) return;
    var btn = pw.querySelector('[type=submit]'); PF.busy(btn, true, 'Saving');
    PF.api('/api/auth/change-password', { method: 'POST', body: { current: pw.current.value, password: pw.password.value } }).then(function () {
      PF.busy(btn, false); pw.reset(); PF.formAlert(pw, 'Password updated. Your other sessions have been signed out.', 'ok');
    }).catch(function (err) { PF.busy(btn, false); if (err.code === 'invalid_credentials') PF.fieldError(pw, 'current', 'This password is not correct.'); else PF.formAlert(pw, err.message); });
  });

  // Sign out
  $('[data-signout]').addEventListener('click', function () { PF.api('/api/auth/signout', { method: 'POST', body: {} }).finally(function () { location.href = '/'; }); });
  $('[data-signout-all]').addEventListener('click', function (e) {
    PF.busy(e.currentTarget, true, 'Signing out');
    PF.api('/api/auth/signout-all', { method: 'POST', body: {} }).finally(function () { location.href = '/signin?signedout=all'; });
  });

  // Delete account
  var df = $('[data-delete-form]');
  df.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = false;
    if (!df.password.value) { PF.fieldError(df, 'password', 'Enter your password.'); bad = true; } else PF.fieldError(df, 'password', '');
    if (df.confirm.value.trim() !== 'DELETE') { PF.fieldError(df, 'confirm', 'Type DELETE in capital letters.'); bad = true; } else PF.fieldError(df, 'confirm', '');
    if (bad) return;
    var btn = df.querySelector('[type=submit]'); PF.busy(btn, true, 'Deleting');
    PF.api('/api/account/delete', { method: 'POST', body: { password: df.password.value, confirm: 'DELETE' } }).then(function () {
      location.href = '/?account=deleted';
    }).catch(function (err) { PF.busy(btn, false); if (err.code === 'invalid_credentials') PF.fieldError(df, 'password', 'This password is not correct.'); else PF.formAlert(df, err.message); });
  });

  load(); loadHistory(false); loadInvoices();
})();
