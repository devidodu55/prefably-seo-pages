/* Checkout return page: polls the backend until the Stripe webhook has been processed. */
(function () {
  'use strict';
  var PF = window.PF, q = new URLSearchParams(location.search), sid = q.get('session_id');
  var $ = function (s) { return document.querySelector(s); };
  var tries = 0;
  function show(k) { ['wait', 'done', 'slow'].forEach(function (x) { $('[data-co-' + x + ']').hidden = x !== k; }); }
  if (!sid) { location.replace('/account#billing'); return; }
  (function poll() {
    PF.api('/api/billing/checkout-status?session_id=' + encodeURIComponent(sid)).then(function (r) {
      if (r.status === 'complete') {
        $('[data-co-plan]').textContent = r.plan_name; $('[data-co-credits]').textContent = new Intl.NumberFormat('en-GB').format(r.credits_total);
        $('[data-co-h]').textContent = r.kind === 'pack' ? 'Credits added' : 'Welcome to ' + r.plan_name;
        $('[data-co-msg]').textContent = r.kind === 'pack' ? r.credits_added.toLocaleString('en-GB') + ' credits have been added to your account. They are valid for 12 months.' : 'Your plan is active and your monthly credits are ready.';
        show('done');
      } else if (++tries < 15) setTimeout(poll, 2000); else show('slow');
    }).catch(function (err) { if (err.status === 404 || err.status === 403) location.replace('/account#billing'); else if (++tries < 15) setTimeout(poll, 2000); else show('slow'); });
  })();
})();
