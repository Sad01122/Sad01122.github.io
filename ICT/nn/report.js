/* OSINT Toolkit — report interactions (reveal on scroll, zoom, print) */
(function () {
  var doc = document.documentElement;

  // Reveal pages as they enter the viewport (once).
  var pages = Array.prototype.slice.call(document.querySelectorAll('.page'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });
    pages.forEach(function (p) { io.observe(p); });
  } else {
    pages.forEach(function (p) { p.classList.add('in'); });
  }

  // Make sure everything is revealed before printing / saving to PDF.
  window.addEventListener('beforeprint', function () {
    pages.forEach(function (p) { p.classList.add('in'); });
  });

  // Fit A4 pages to narrow screens (screen only; print always uses 100%).
  function fitZoom() {
    var z = Math.min(1, (doc.clientWidth - 14) / 794);
    doc.style.setProperty('--zoom', z.toFixed(4));
  }
  fitZoom();
  window.addEventListener('resize', fitZoom);

  // Print button(s)
  Array.prototype.forEach.call(document.querySelectorAll('[data-print]'), function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      pages.forEach(function (p) { p.classList.add('in'); });
      window.print();
    });
  });
})();
