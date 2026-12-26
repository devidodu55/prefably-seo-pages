/* Highlights the current section in a sticky table of contents (docs and legal pages). */
(function () {
  'use strict';
  var toc = document.querySelector('[data-toc]'); if (!toc || !('IntersectionObserver' in window)) return;
  var links = Array.prototype.slice.call(toc.querySelectorAll('a[href^="#"]'));
  var map = {}; links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting && map[en.target.id]) {
        links.forEach(function (a) { a.classList.remove('on'); a.removeAttribute('aria-current'); });
        map[en.target.id].classList.add('on'); map[en.target.id].setAttribute('aria-current', 'location');
      }
    });
  }, { rootMargin: '-90px 0px -70% 0px' });
  Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
})();
/* Legal pages: collapse the long table of contents on small screens. */
(function () { var d = document.querySelector('[data-toc-details]'); if (d && window.matchMedia('(max-width: 900px)').matches) d.open = false; })();
