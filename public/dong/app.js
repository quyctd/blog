// Đồng site: language toggle, the rotating headline word and pop-in reveals.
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

  /* ---------- screen stories ----------
     Each [data-loop] block tells its screen's story once, as it comes into view, then rests on the finished screen.
     It replays only after leaving the viewport. Motion is springs (the same spring() as the headline): pieces of the
     real screenshot rise, grow or draw into place over a mask in the screen's own colour. Reduced motion, or no
     IntersectionObserver: nothing runs and the plain screenshot shows. */
  var loops = document.querySelectorAll('[data-loop]');
  if ('IntersectionObserver' in window && !reduce && document.body.animate) {
    root.classList.add('loops');
    var hasLinear = window.CSS && CSS.supports && CSS.supports('animation-timing-function', 'linear(0, 1)');
    var sp = function (d, r) { var s = spring(d, r); return hasLinear ? s : { easing: 'cubic-bezier(.16,1,.3,1)', duration: s.duration }; };
    var RISE = sp(1, .45), GROW = sp(1, .55), DRAW = sp(1, .9), QUICK = sp(1, .3);
    var BANNER = sp(.86, .42), DROP = sp(.82, .5), RELEASE = sp(.7, .35), SWITCH = sp(.86, .35);
    var num = function (el, k) { return parseFloat(el.style.getPropertyValue('--' + k)) || 0; };

    /* once per block: give each piece its slice of the screenshot and a mask underneath */
    var prep = function (l) {
      var base = l.querySelector('img');
      l.querySelectorAll('[data-fx]').forEach(function (el) {
        var t = el.getAttribute('data-fx');
        if (t === 'flash' || t === 'fill') return;
        var cv = document.createElement('i');
        cv.className = 'fx-cv' + (t === 'press' ? ' round' : '');
        cv.setAttribute('style', el.getAttribute('style'));
        if (el.hasAttribute('lang')) cv.setAttribute('lang', el.getAttribute('lang'));
        el.parentNode.insertBefore(cv, el);
        var x = num(el, 'x'), y = num(el, 'y'), w = num(el, 'w'), h = num(el, 'h');
        el.style.backgroundImage = 'url(' + (el.getAttribute('data-src') || base.getAttribute('src')) + ')';
        el.style.backgroundSize = (10000 / w) + '% ' + (10000 / h) + '%';
        el.style.backgroundPosition = (w < 100 ? x / (100 - w) * 100 : 0) + '% ' + (h < 100 ? y / (100 - h) * 100 : 0) + '%';
      });
    };

    /* the story, built paused at its first frame */
    var story = function (l) {
      var A = [];
      var go = function (el, kf, o, delay, fill) {
        if (!el) return;
        var a = el.animate(kf, { duration: o.duration, easing: o.easing, delay: delay || 0, fill: fill || 'backwards' });
        a.pause(); a.currentTime = 0; A.push(a);
      };
      l.querySelectorAll('[data-fx]').forEach(function (el) {
        var t = el.getAttribute('data-fx'), at = +el.getAttribute('data-at') || 0;
        if (t === 'rise') go(el, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], RISE, at);
        if (t === 'grow') go(el, [{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], GROW, at);
        if (t === 'draw') go(el, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], DRAW, at);
        if (t === 'flash') go(el, [{ opacity: 0 }, { opacity: .9, offset: .1 }, { opacity: 0 }], { duration: 560, easing: 'ease-out' }, at);
        if (t === 'fill') go(el, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 5200, easing: 'linear' }, at, 'both');
        if (t === 'press') {   // down fast, released on a spring
          go(el, [{ transform: 'none' }, { transform: 'scale(.86)' }], { duration: 110, easing: 'ease-out' }, at, 'forwards');
          go(el, [{ transform: 'scale(.86)' }, { transform: 'none' }], RELEASE, at + 110, 'forwards');
        }
      });
      if (l.classList.contains('s-catch')) {   // the bank's banner drops in, lifts away, and Đồng's card drops into its place
        var nb = l.querySelector('.nb'), hide = { opacity: 0, transform: 'translateY(-120%) scale(.96)' }, show = { opacity: 1, transform: 'none' };
        go(nb, [hide, show], BANNER, 300, 'both');
        go(nb, [show, hide], QUICK, 2100, 'forwards');
        go(l.querySelector('.bk'), [{ filter: 'blur(0)', opacity: 1 }, { filter: 'blur(2.2px)', opacity: .75 }], { duration: 450, easing: 'cubic-bezier(.4,0,.2,1)' }, 2150);
        go(l.querySelector('.dim'), [{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease' }, 2150);
        go(l.querySelector('.card'), [{ opacity: 0, transform: 'translateY(-28px) scale(.96)' }, show], DROP, 2250);
      }
      if (l.classList.contains('lockrow')) {   // App Lock switches on, Face ID answers
        go(l.querySelector('.tg'), [{ backgroundColor: '#e9e9eb' }, { backgroundColor: '#34c759' }], { duration: 250, easing: 'ease-out' }, 700);
        go(l.querySelector('.tg i'), [{ transform: 'translateX(-20px)' }, { transform: 'none' }], SWITCH, 700);
        go(l.querySelector('.fid'), [{ transform: 'none' }, { transform: 'scale(1.12)', offset: .35 }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.3,.7,.4,1)' }, 950);
      }
      return A;
    };

    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var l = e.target;
        if (e.isIntersecting && e.intersectionRatio >= .25 && !l._played) {
          l._played = true;
          l._A.forEach(function (a) { a.play(); });
        } else if (!e.isIntersecting && l._played) {   // gone from view: rewind so it tells the story again next time
          l._A.forEach(function (a) { a.cancel(); });
          l._A = story(l); l._played = false;
        }
      });
    }, { threshold: [0, .25] });
    loops.forEach(function (l) { prep(l); l._A = story(l); io.observe(l); });
  }

  /* the one underline draws once its heading is in view */
  var marks = document.querySelectorAll('[data-mark]');
  if ('IntersectionObserver' in window && !reduce) {
    var mo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); mo.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -20% 0px' });
    marks.forEach(function (m) { mo.observe(m); });
  } else { marks.forEach(function (m) { m.classList.add('in'); }); }

})();
