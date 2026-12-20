(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* reveal on scroll */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' }) : null;
  $$('.reveal, .trail, .flow').forEach(function (el) { if (io) io.observe(el); else el.classList.add('in'); });

  /* count up the real reading (6M+) */
  $$('[data-count]').forEach(function (el) {
    var end = parseFloat(el.getAttribute('data-count'));
    if (reduce || !io) return;
    var run = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; run.disconnect();
      var t0 = performance.now();
      (function tick(t) {
        var p = Math.min((t - t0) / 1400, 1), v = 1 - Math.pow(1 - p, 3);
        el.textContent = String(Math.round(end * v));
        if (p < 1) requestAnimationFrame(tick); else el.textContent = String(end);
      })(t0);
    }, { threshold: 0.6 });
    el.textContent = '0';
    run.observe(el);
  });

  /* theme switch: circular reveal from the button */
  var root = document.documentElement, tbtn = $('#theme-toggle');
  var meta = $('meta[name="theme-color"]');
  var paint = function (t) {
    root.dataset.theme = t;
    if (meta) meta.setAttribute('content', t === 'light' ? '#E9E9E9' : '#101010');
    if (tbtn) tbtn.setAttribute('aria-label', 'Switch to ' + (t === 'light' ? 'dark' : 'light') + ' theme');
  };
  paint(root.dataset.theme || 'dark');
  if (tbtn) tbtn.addEventListener('click', function (e) {
    var next = root.dataset.theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('theme', next); } catch (err) {}
    if (reduce || !document.startViewTransition) { paint(next); return; }
    var r = tbtn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    var rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    var vt = document.startViewTransition(function () { paint(next); });
    vt.ready.then(function () {
      root.animate({ clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + rad + 'px at ' + x + 'px ' + y + 'px)'] },
        { duration: 700, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' });
    }).catch(function () {});
  });

  /* floating download button: shown once the page is scrolled, tucked away over the footer */
  var fab = $('#fab'), foot = $('#contact');
  if (fab) {
    var past = false, inFoot = false;
    var sync = function () { fab.classList.toggle('show', past && !inFoot); };
    var onScroll = function () { past = window.scrollY > 400; sync(); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    if (foot && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { inFoot = es[0].isIntersecting; sync(); }, { threshold: 0.25 }).observe(foot);
    }
  }

  /* current section in the nav */
  var links = $$('.nav a[href^="#"]').filter(function (a) { return !a.classList.contains('btn'); });
  if ('IntersectionObserver' in window) {
    var secs = links.map(function (a) { return $(a.getAttribute('href')); }).filter(Boolean);
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.setAttribute('aria-current', a.getAttribute('href') === '#' + e.target.id ? 'true' : 'false'); });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    secs.forEach(function (s) { spy.observe(s); });
  }

  // eased mouse-wheel scrolling; native scrolling is kept for reduced motion and keyboard use
  if (!reduce) {
    var tY = 0, pos = 0, anim = false;
    var step = function () {
      var d = tY - pos;
      if (Math.abs(d) < 0.5) { pos = tY; window.scrollTo({ top: pos, behavior: 'instant' }); anim = false; return; }
      pos += d * 0.1;
      window.scrollTo({ top: pos, behavior: 'instant' });
      requestAnimationFrame(step);
    };
    window.addEventListener('wheel', function (e) {
      if (e.ctrlKey || e.defaultPrevented) return;
      e.preventDefault();
      var dy = e.deltaY;
      if (e.deltaMode === 1) dy *= 32; else if (e.deltaMode === 2) dy *= window.innerHeight;
      var max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (!anim) { pos = window.scrollY || 0; tY = pos; }
      tY = Math.min(max, Math.max(0, tY + dy));
      if (!anim) { anim = true; requestAnimationFrame(step); }
    }, { passive: false });
  }
})();
