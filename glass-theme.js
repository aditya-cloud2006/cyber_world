/* Prayoglok glass pointer glow: lavender light follows the cursor over glass cards.
   Visual only — no logic, no storage, passive listeners, reduced-motion safe. */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!matchMedia('(pointer: fine)').matches) return;
  var SEL = '.card,.ac-card,.module,.lesson,.deviceCard,.stat';
  var raf = 0, last = null;
  document.addEventListener('pointermove', function (e) {
    last = e;
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = 0;
      if (!last || document.pointerLockElement) return;
      var el = last.target && last.target.closest ? last.target.closest(SEL) : null;
      if (!el) return;
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', ((last.clientX - r.left) / r.width * 100) + '%');
      el.style.setProperty('--my', ((last.clientY - r.top) / r.height * 100) + '%');
    });
  }, { passive: true });
})();
