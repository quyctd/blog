// Glimpse site: the preview carousel, the file-type ticker and finder, ⌘K and top-bar highlighting.
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- hero carousel ---------- */
  var SLIDES = [
    { file: 'README.md', open: 'Open with TextEdit', cap: 'Markdown, set like a book.', tail: 'Contents, callouts, maths and diagrams.' },
    { file: 'trails.sqlite', open: 'Open', cap: 'A database, without a database app.', tail: 'Every table and view, thousands of rows.' },
    { file: 'tiles.ts', open: 'Open with Xcode', cap: 'Code the way your editor shows it.', tail: 'Line numbers and real colours.' },
    { file: 'Atlas-1.4-source.zip', open: 'Open with Archive Utility', cap: 'Inside the zip, without unzipping.', tail: 'Folders, sizes and dates.' },
    { file: 'langbiang-scan.ply', open: 'Open', cap: 'A 3D scan you can turn around.', tail: 'Drag to rotate, scroll to zoom.' }
  ];
  var stage = document.querySelector('[data-stage]');
  if (stage) {
    var imgs = stage.querySelectorAll('.shot img');
    var picks = stage.querySelectorAll('[data-pick]');
    var dots = stage.querySelectorAll('.dots .d');
    var cap = stage.querySelector('[data-cap]');
    var fileEl = stage.querySelector('[data-file]');
    var openEl = stage.querySelector('[data-open]');
    var win = stage.querySelector('[data-win]');
    var key = stage.querySelector('[data-key]');
    var pp = stage.querySelector('[data-pp]');
    var cur = 0, paused = reduce, timer = null, first = true;
    var PAUSE = pp.innerHTML;
    var PLAY = '<svg viewBox="0 0 14 14" fill="currentColor"><path d="M4 2.2v9.6L12 7z"/></svg>';

    function esc(t) { var d = document.createElement('div'); d.textContent = t; return d.innerHTML; }

    // Each change: the key goes down, then the new preview rises.
    function show(i) {
      cur = (i + SLIDES.length) % SLIDES.length;
      var s = SLIDES[cur];
      if (!first && !reduce && key) {
        key.classList.add('down');
        setTimeout(function () { key.classList.remove('down'); }, 160);
        win.classList.remove('pop'); void win.offsetWidth; win.classList.add('pop');
      }
      first = false;
      for (var k = 0; k < imgs.length; k++) {
        imgs[k].classList.toggle('on', k === cur);
        dots[k].classList.remove('on');
        var b = dots[k].querySelector('b'); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
      }
      picks.forEach(function (p) { p.setAttribute('aria-selected', +p.getAttribute('data-pick') === cur ? 'true' : 'false'); });
      dots[cur].classList.add('on');
      cap.innerHTML = esc(s.cap) + ' <span>' + esc(s.tail) + '</span>';
      fileEl.textContent = s.file;
      openEl.textContent = s.open;
      win.setAttribute('aria-label', 'Glimpse previewing ' + s.file + ': ' + imgs[cur].alt);
    }

    // The active dot's bar fills; when it ends, move on.
    stage.querySelector('.dots').addEventListener('animationend', function (e) {
      if (e.animationName !== 'fill' || paused) return;
      clearTimeout(timer);
      timer = setTimeout(function () { show(cur + 1); }, 300);
    });

    function setPaused(p) {
      paused = p;
      stage.classList.toggle('paused', p);
      pp.innerHTML = p ? PLAY : PAUSE;
      pp.setAttribute('aria-label', p ? 'Play' : 'Pause');
      if (!p && reduce) { show(cur + 1); }
    }
    pp.addEventListener('click', function () { setPaused(!paused); });
    if (reduce) { pp.hidden = true; }

    picks.forEach(function (c) {
      var i = +c.getAttribute('data-pick');
      c.addEventListener('click', function () { show(i); });
      c.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          var n = (i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + SLIDES.length) % SLIDES.length;
          var sib = c.parentNode.querySelector('[data-pick="' + n + '"]');
          if (sib) sib.focus();
          show(n);
        }
      });
    });

    // Don't run the carousel while it's off screen.
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        stage.classList.toggle('paused', paused || !es[0].isIntersecting);
      }).observe(stage);
    }
    show(0);
    if (paused) stage.classList.add('paused');
  }

  /* ---------- ticker: a shelf of real extensions ---------- */
  var ticker = document.querySelector('[data-ticker]');
  var all = window.GLIMPSE_TYPES || [];
  if (ticker && all.length) {
    var pool = [];
    all.forEach(function (g) { g.exts.slice(0, 14).forEach(function (e) { pool.push(e); }); });
    // A fixed shuffle, so the shelf looks the same on every visit.
    var seed = 7;
    for (var i = pool.length - 1; i > 0; i--) { seed = (seed * 9301 + 49297) % 233280; var j = Math.floor(seed / 233280 * (i + 1)); var t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
    var half = Math.ceil(pool.length / 2);
    [pool.slice(0, half), pool.slice(half)].forEach(function (list) {
      var row = document.createElement('div'); row.className = 'row';
      var html = list.map(function (e) { return '<span><b>.</b>' + e + '</span>'; }).join('');
      row.innerHTML = html + html;
      ticker.appendChild(row);
    });
  }

  /* ---------- file-type finder ---------- */
  var GLYPH = {
    Documents: '<svg viewBox="0 0 28 28"><rect x="2" y="6" width="24" height="16" rx="4" fill="currentColor"/><path d="M7 18v-8l3 4 3-4v8M17 10v8M14.5 15.5 17 18l2.5-2.5" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    Code: '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 8-6 6 6 6M19 8l6 6-6 6M16 5l-4 18"/></svg>',
    Data: '<svg viewBox="0 0 28 28"><ellipse cx="14" cy="7" rx="10" ry="3.6" fill="currentColor"/><path d="M4 7v14c0 2 4.5 3.6 10 3.6S24 23 24 21V7c0 2-4.5 3.6-10 3.6S4 9 4 7z" fill="currentColor"/><path d="M4 14c0 2 4.5 3.6 10 3.6S24 16 24 14" stroke="#fff" stroke-width="1.6" fill="none"/></svg>',
    Archives: '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="4" y="5" width="20" height="6" rx="1.5"/><path d="M5.5 11v12h17V11M11 15.5h6"/></svg>',
    Apps: '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="4" y="4" width="20" height="20" rx="5"/><path d="M10 18.5 14 9.5l4 9M11.5 15.5h5" stroke-linecap="round"/></svg>',
    Models: '<svg viewBox="0 0 28 28" fill="currentColor"><path d="M14 2.5 24.5 8.3v11.4L14 25.5 3.5 19.7V8.3z"/><path d="M3.5 8.3 14 14l10.5-5.7M14 14v11.5" stroke="#fff" stroke-width="1.6" fill="none" stroke-linejoin="round"/></svg>',
    Maps: '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3.5 7 10 4.5l8 3 6.5-2.5v15.5L18 23l-8-3-6.5 2.5z"/><path d="M10 4.5V20M18 7.5V23"/></svg>',
    Media: '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 23 12.5 5h3L23 23M8.5 16h11"/></svg>'
  };
  var SHORT = { 'Apps, Installers and Disk Images': 'Apps and installers', '3D Models and Point Clouds': '3D models', 'Fonts, SVG and Subtitles': 'Fonts, SVG and subtitles', 'Code and Text': 'Code and text' };
  var SHOWN = 14;
  // File types people often ask about that macOS already previews itself.
  var APPLE = 'jpg jpeg png gif heic heif webp tiff tif bmp pdf mp3 m4a wav aac aiff flac mp4 mov m4v avi key pages numbers docx doc xlsx xls pptx ppt rtf'.split(' ');

  var tilesEl = document.querySelector('[data-tiles]');
  var q = document.querySelector('[data-q]');
  var answer = document.querySelector('[data-answer]');
  var groups = window.GLIMPSE_TYPES || [];
  var open = {};

  function glyph(id) { return GLYPH[id] || GLYPH.Documents; }

  function render(term) {
    term = (term || '').trim().toLowerCase().replace(/^\*?\./, '');
    var html = '', exact = null, hits = 0;
    groups.forEach(function (g, gi) {
      var name = SHORT[g.name] || g.name;
      var list = g.exts, matched = [];
      if (term) {
        matched = list.filter(function (e) { return e.indexOf(term) === 0; });
        if (list.indexOf(term) >= 0 && !exact) exact = { ext: term, group: name };
        hits += matched.length;
      }
      var hidden = term && !matched.length;
      var showAll = open[gi] || term;
      var visible = term ? matched : (showAll ? list : list.slice(0, SHOWN));
      html += '<div class="tile"' + (hidden ? ' hidden' : '') + '>' +
        '<div class="tile-head"><span class="tg">' + glyph(g.id) + '</span>' + '<b>' + name + '</b><em>' + list.length + '</em></div>' +
        '<div class="exts">' + visible.map(function (e) {
          return '<span class="ext' + (term ? ' hit' : '') + '">.' + e + '</span>';
        }).join('') +
        (!term && !showAll && list.length > SHOWN ? '<button class="more" type="button" data-more="' + gi + '">+' + (list.length - SHOWN) + ' more</button>' : '') +
        (!term && open[gi] ? '<button class="more" type="button" data-less="' + gi + '">Show less</button>' : '') +
        '</div></div>';
    });
    tilesEl.innerHTML = html;

    if (!term) { answer.innerHTML = ''; return; }
    var t = '.' + term.replace(/[<>&"]/g, '');
    if (exact) {
      answer.innerHTML = '<span class="yes">Yes.</span> Glimpse previews <b>' + t + '</b> files, under ' + exact.group + '.';
    } else if (APPLE.indexOf(term) >= 0) {
      answer.innerHTML = '<b>' + t + '</b> is one macOS already previews well, so Glimpse leaves it to Quick Look.';
    } else if (hits) {
      answer.innerHTML = hits + (hits === 1 ? ' file type starts' : ' file types start') + ' with <b>' + t + '</b>.';
    } else {
      answer.innerHTML = 'Not yet. Glimpse doesn’t read <b>' + t + '</b> files. <a href="mailto:quy.dc98@gmail.com?subject=' +
        encodeURIComponent('Glimpse: please add ' + t) + '">Ask for it</a>.';
    }
  }

  if (tilesEl && q) {
    render('');
    q.addEventListener('input', function () { render(q.value); });
    tilesEl.addEventListener('click', function (e) {
      var m = e.target.closest('[data-more]'), l = e.target.closest('[data-less]');
      if (m) { open[m.getAttribute('data-more')] = true; render(q.value); }
      if (l) { open[l.getAttribute('data-less')] = false; render(q.value); }
    });
  }

  function focusFinder() {
    var sec = document.getElementById('types');
    if (!sec || !q) return;
    sec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    setTimeout(function () { q.focus({ preventScroll: true }); q.select(); }, reduce ? 0 : 350);
  }
  document.querySelectorAll('[data-find]').forEach(function (b) { b.addEventListener('click', focusFinder); });
  document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); focusFinder(); }
    if (e.key === 'Escape' && document.activeElement === q) { q.value = ''; render(''); q.blur(); }
  });

  /* ---------- top bar: mark the section in view ---------- */
  var links = document.querySelectorAll('.top nav a[href^="#"]');
  var ids = ['top', 'previews', 'types', 'quiet', 'faq'];
  if (links.length && 'IntersectionObserver' in window) {
    var visible = {};
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { visible[en.target.getAttribute('data-sec')] = en.isIntersecting; });
      var pick = null;
      for (var i = ids.length - 1; i >= 0; i--) { if (visible[ids[i]]) { pick = ids[i]; } }
      links.forEach(function (a) { a.classList.toggle('sel', pick && a.getAttribute('href') === '#' + pick); });
    }, { rootMargin: '-35% 0px -55% 0px' });
    ids.forEach(function (id) {
      var el = id === 'top' ? document.querySelector('.hero') : document.getElementById(id);
      if (el) { el.setAttribute('data-sec', id); io.observe(el); }
    });
  }
})();
