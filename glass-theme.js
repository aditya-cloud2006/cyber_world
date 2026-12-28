/* Prayoglok scroll motion: cards rise in as you reach them, plus a progress line.
   Runs on every themed page. Content rendered later by scripts is picked up too. */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  var SEL = '.card,.ac-card,.module,.lesson,.lesson-section,.mod,.stat,.head,.panel:not(.hud),.step-pill';
  var io = new IntersectionObserver(function (entries) {
    var n = 0;
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.style.animationDelay = Math.min(n++, 5) * 60 + 'ms';
      e.target.classList.add('gs-in');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -5% 0px' });
  var seen = new WeakSet();
  function scan() {
    document.querySelectorAll(SEL).forEach(function (el) {
      if (seen.has(el) || (el.parentElement && el.parentElement.closest('.gs-rv'))) return;
      seen.add(el);
      el.classList.add('gs-rv');
      io.observe(el);
    });
  }
  function start() {
    if (document.getElementById('loading')) return; /* 3D hall keeps its own UI */
    scan();
    var queued = 0;
    new MutationObserver(function () {
      if (queued) return;
      queued = requestAnimationFrame(function () { queued = 0; scan(); });
    }).observe(document.body, { childList: true, subtree: true });
    var bar = document.createElement('div');
    bar.id = 'gsBar';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    addEventListener('scroll', function () {
      var max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? scrollY / max : 0) + ')';
    }, { passive: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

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
