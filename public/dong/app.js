// Đồng site: language toggle, the rotating headline word, the How it works tabs (three ways in, one phone) and pop-in reveals.
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lang = root.getAttribute('data-lang') === 'en' ? 'en' : 'vi';

  /* ---------- language ---------- */
  var fullTitle = document.title;
  var onLang = [];
  function applyLang(l) {
    lang = l;
    root.setAttribute('data-lang', l);
    root.lang = l;
    var t = fullTitle.split(' | ');
    document.title = t.length === 2 ? (l === 'vi' ? t[0] : t[1]) : fullTitle;
    document.querySelectorAll('.lang').forEach(function (b) {
      b.textContent = l === 'vi' ? 'EN' : 'VI';
      b.setAttribute('aria-label', l === 'vi' ? 'Switch to English' : 'Chuyển sang tiếng Việt');
    });
    onLang.forEach(function (f) { f(l); });
  }
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.lang')) return;
    applyLang(lang === 'vi' ? 'en' : 'vi');
    try { localStorage.setItem('dong-lang', lang); } catch (err) {}
  });
  applyLang(lang);

  /* ---------- headline: the green word names what the phone is showing ---------- */
  var WORDS = {
    vi: ['đã chi.', 'tự ghi.', 'đang có.', 'đang nợ.'],
    en: ['spent.', 'caught.', 'owned.', 'owed.']
  };
  function spring(damping, response) {
    var w0 = 2 * Math.PI / response, wd = w0 * Math.sqrt(Math.max(1e-6, 1 - damping * damping));
    function x(t) {
      if (damping >= 1) { return 1 - (1 + w0 * t) * Math.exp(-w0 * t); }
      return 1 - Math.exp(-damping * w0 * t) * (Math.cos(wd * t) + (damping * w0 / wd) * Math.sin(wd * t));
    }
    var T = 0;
    for (var t = 0; t < 4; t += 0.005) { if (Math.abs(x(t) - 1) > 0.001) { T = t; } }
    T += 0.02;
    var pts = [];
    for (var k = 0; k <= 60; k++) { pts.push(x(T * k / 60).toFixed(4)); }
    return { easing: 'linear(' + pts.join(',') + ')', duration: Math.round(T * 1000) };
  }
  var WIDTH = spring(0.9, 0.3), IN = spring(0.8, 0.3);

  var heads = [];
  document.querySelectorAll('[data-hl-word]').forEach(function (word) {
    var l = word.closest('[lang]').getAttribute('lang');
    var box = word.querySelector('[data-hl-in]');
    var h = { l: l, word: word, box: box, index: 0, current: null };
    function layer(text) {
      var el = document.createElement('span'); el.className = 'hl-clip';
      var chars = Array.from(text).map(function (c) {
        var ch = document.createElement('span'); ch.className = 'ch'; ch.textContent = c === ' ' ? '\u00a0' : c; el.appendChild(ch); return ch;
      });
      box.appendChild(el);
      return { el: el, chars: chars };
    }
    h.layer = layer;
    box.querySelector('.hl-clip').remove();
    h.current = layer(WORDS[l][0]);
    // Keep room for the longest word so the line never reflows as the words change.
    h.reserve = function () {
      if (!word.offsetParent) return;
      var probe = document.createElement('span');
      probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap';
      word.appendChild(probe);
      var w = 0;
      WORDS[l].forEach(function (t) { probe.textContent = t; w = Math.max(w, probe.getBoundingClientRect().width); });
      probe.remove();
      word.style.minWidth = Math.ceil(w) + 'px';
    };
    heads.push(h);
  });
  function reserveAll() { heads.forEach(function (h) { h.reserve(); }); }
  reserveAll();
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(reserveAll); }
  addEventListener('resize', reserveAll);
  onLang.push(function () { requestAnimationFrame(reserveAll); });

  function headline(i) {
    heads.forEach(function (h) {
      i = i % WORDS[h.l].length;
      if (i === h.index) return;
      h.index = i;
      var visible = !!h.word.offsetParent && !reduce && h.box.animate;
      var old = h.current;
      if (!visible) { old.el.remove(); h.current = h.layer(WORDS[h.l][i]); return; }
      var from = h.box.getBoundingClientRect().width;
      old.el.classList.add('gone');
      var outs = old.chars.map(function (ch, k) {
        return ch.animate([{ transform: 'none', opacity: 1, filter: 'blur(0)' }, { transform: 'translateY(-.6em)', opacity: 0, filter: 'blur(3px)' }],
          { duration: 130, delay: k * 6, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' });
      });
      Promise.all(outs.map(function (a) { return a.finished; })).then(function () { old.el.remove(); }, function () { old.el.remove(); });
      h.current = h.layer(WORDS[h.l][i]);
      h.box.getAnimations().forEach(function (a) { a.cancel(); });
      var to = h.box.getBoundingClientRect().width;
      h.box.animate([{ width: from + 'px' }, { width: to + 'px' }], { duration: WIDTH.duration, easing: WIDTH.easing });
      var lead = 40 + old.chars.length * 3;
      h.current.chars.forEach(function (ch, k) {
        ch.animate([{ transform: 'translateY(.7em)', opacity: 0, filter: 'blur(3px)' }, { transform: 'none', opacity: 1, filter: 'blur(0)' }],
          { duration: IN.duration, delay: lead + k * 12, easing: IN.easing, fill: 'backwards' });
      });
    });
  }

  /* rotate the word while the hero is on screen and the tab is visible */
  var hero = document.querySelector('.hero'), heroOn = true, step = 0;
  if ('IntersectionObserver' in window && hero) {
    new IntersectionObserver(function (es) { heroOn = es[0].isIntersecting; }).observe(hero);
  }
  if (!reduce) {
    setInterval(function () { if (heroOn && !document.hidden) { step += 1; headline(step); } }, 2800);
  }

  /* ---------- header: a hairline once the page scrolls ---------- */
  var top = document.querySelector('.top');
  function onScroll() { if (top) top.classList.toggle('scrolled', scrollY > 8); }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- pop-in reveals ---------- */
  var pops = document.querySelectorAll('[data-pop]');
  if ('IntersectionObserver' in window && !reduce) {
    var po = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); po.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    pops.forEach(function (p) { po.observe(p); });
  } else { pops.forEach(function (p) { p.classList.add('in'); }); }

  /* the one underline draws once its heading is in view */
  var marks = document.querySelectorAll('[data-mark]');
  if ('IntersectionObserver' in window && !reduce) {
    var mo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); mo.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -20% 0px' });
    marks.forEach(function (m) { mo.observe(m); });
  } else { marks.forEach(function (m) { m.classList.add('in'); }); }

  /* How it works: three tabs pick the way in and the phone's screen (arrow keys move between tabs) */
  var ways = document.querySelector('[data-ways]');
  if (!ways) return;
  var tabs = Array.prototype.slice.call(ways.querySelectorAll('[role="tab"]'));
  var panel = ways.querySelector('[role="tabpanel"]');
  function pick(tab, focus) {
    var k = tab.getAttribute('data-way');
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    panel.setAttribute('aria-labelledby', tab.id);
    ways.querySelectorAll('.way, .scr > .s').forEach(function (el) { el.classList.toggle('on', el.getAttribute('data-way') === k); });
    if (focus) tab.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { pick(t); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      pick(tabs[(i + d + tabs.length) % tabs.length], true);
    });
  });
})();
