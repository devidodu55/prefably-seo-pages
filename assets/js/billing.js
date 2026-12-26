/* Pricing / purchase flow. Used on /pricing and /account.
   The browser only sends a plan or pack key plus the consent checkboxes; prices and Stripe IDs live on the server. */
(function () {
  'use strict';
  var PF = window.PF;
  var PRICES = { pro: { monthly: '19.99 €', yearly: '209 €' }, ultra: { monthly: '59.99 €', yearly: '629 €' } };
  var NAMES = { pro: 'Prefably Pro', ultra: 'Prefably Ultra', pack_1000: '1,000 credit pack', pack_5000: '5,000 credit pack' };
  var PACK_PRICES = { pack_1000: '12.99 €', pack_5000: '54.99 €' };
  var period = 'monthly';
  var params = new URLSearchParams(location.search);
  if (params.get('period') === 'yearly') period = 'yearly';

  function setPeriod(p) {
    period = p;
    document.querySelectorAll('[data-period]').forEach(function (b) { var on = b.getAttribute('data-period') === p; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    document.querySelectorAll('[data-price]').forEach(function (e) { e.textContent = PRICES[e.getAttribute('data-price')][p]; });
    document.querySelectorAll('[data-per]').forEach(function (e) { e.textContent = p === 'yearly' ? '/ year' : '/ month'; });
    document.querySelectorAll('[data-yearly-note]').forEach(function (e) {
      var k = e.getAttribute('data-yearly-note');
      e.textContent = p === 'yearly' ? 'Billed ' + PRICES[k].yearly + ' once a year. Credits renew monthly.' : 'Billed monthly. Cancel anytime.';
    });
  }
  document.querySelectorAll('[data-period]').forEach(function (b) { b.addEventListener('click', function () { setPeriod(b.getAttribute('data-period')); }); });
  setPeriod(period);

  var dlg = document.getElementById('checkout-dlg');
  var form = dlg && dlg.querySelector('[data-checkout-form]');
  var current = null;

  function open(item) {
    current = item;
    var isPack = item.kind === 'pack';
    dlg.querySelector('[data-co-kind]').textContent = isPack ? 'Credit pack' : 'Subscription';
    dlg.querySelector('[data-co-title]').textContent = NAMES[item.key];
    dlg.querySelector('[data-co-summary]').textContent = isPack
      ? PACK_PRICES[item.key] + ', one-time purchase. Credits are added to your account as soon as the payment is confirmed and stay valid for 12 months.'
      : (period === 'yearly' ? PRICES[item.key].yearly + ' per year' : PRICES[item.key].monthly + ' per month') + ', renews automatically. Cancel anytime from your account.';
    dlg.querySelector('[data-co-sub]').hidden = isPack;
    dlg.querySelector('[data-co-pack]').hidden = !isPack;
    form.reset(); PF.formAlert(form, null);
    dlg.showModal();
  }

  function start(item) {
    PF.session().then(function (user) {
      if (!user) {
        var next = '/pricing?' + (item.kind === 'pack' ? 'pack=' + item.key : 'plan=' + item.key + (period === 'yearly' ? '&period=yearly' : ''));
        location.href = '/signup?next=' + encodeURIComponent(next);
        return;
      }
      if (item.kind === 'plan' && user.plan && user.plan !== 'free') { location.href = '/account#billing'; return; }
      open(item);
    });
  }
  document.addEventListener('click', function (e) {
    var p = e.target.closest('[data-buy-plan]'); if (p) { start({ kind: 'plan', key: p.getAttribute('data-buy-plan') }); return; }
    var k = e.target.closest('[data-buy-pack]'); if (k) { start({ kind: 'pack', key: k.getAttribute('data-buy-pack') }); }
  });

  if (form) {
    dlg.querySelector('[data-co-cancel]').addEventListener('click', function () { dlg.close(); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var isPack = current.kind === 'pack';
      var accept = form.acceptTerms.checked, imm = form.immediateStart.checked, waiver = form.waiver.checked;
      if (!accept) return PF.formAlert(form, 'Please accept the Terms of Use and the Terms of Sale to continue.');
      if (!isPack && !imm) return PF.formAlert(form, 'Please confirm that your subscription can start immediately.');
      if (isPack && !waiver) return PF.formAlert(form, 'Please confirm the immediate availability of your credits to continue.');
      var btn = dlg.querySelector('[data-co-submit]'); PF.busy(btn, true, 'Opening Stripe');
      PF.api('/api/billing/checkout', { method: 'POST', body: isPack
        ? { kind: 'pack', pack: current.key, acceptTerms: true, waiver: true }
        : { kind: 'subscription', plan: current.key, period: period, acceptTerms: true, immediateStart: true } })
        .then(function (r) { location.href = r.url; })
        .catch(function (err) { PF.busy(btn, false); PF.formAlert(form, err.message); });
    });
  }

  // Deep links: /pricing?plan=pro&period=yearly or /pricing?pack=pack_1000 (after sign-up)
  var qp = params.get('plan'), qk = params.get('pack');
  if (dlg && (qp === 'pro' || qp === 'ultra')) PF.session().then(function (u) { if (u) start({ kind: 'plan', key: qp }); });
  if (dlg && (qk === 'pack_1000' || qk === 'pack_5000')) PF.session().then(function (u) { if (u) start({ kind: 'pack', key: qk }); });

  window.PFBilling = { open: start, setPeriod: setPeriod };
})();
