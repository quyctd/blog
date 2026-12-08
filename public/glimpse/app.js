// Glimpse site: the preview carousel, the file-type finder, ⌘K and top-bar highlighting.
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- headline: "Space" presses with the demo's key; the last word names what the demo opens ---------- */
  (function () {
    var sp = document.querySelector('[data-hl-sp]'), word = document.querySelector('[data-hl-word]'), box = document.querySelector('[data-hl-in]'), bar = document.querySelector('[data-hl-bar]');
    if (!sp || !word || !box || !word.animate) return;
    // One word per demo file. The Markdown slide keeps the tagline's own word, so each cycle starts and ends on "anything."
    var WORDS = ['anything.', 'databases.', 'code.', 'zips.', '3D scans.'];
    var BAR = getComputedStyle(bar).borderLeftColor;

    // Springs as CSS linear(), from a damping ratio and a response time in seconds.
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
    var KEY_UP = spring(0.55, 0.26), WIDTH = spring(0.9, 0.3), IN = spring(0.8, 0.3);

    function layer(text) {
      var el = document.createElement('span'); el.className = 'hl-clip';
      var list = text.split('').map(function (c) { var ch = document.createElement('span'); ch.className = 'ch'; ch.textContent = c === ' ' ? ' ' : c; el.appendChild(ch); return ch; });
      box.insertBefore(el, bar);
      return { el: el, chars: list };
    }
    var first = box.querySelector('.hl-clip');
    first.remove();
    var current = layer(WORDS[0]), index = 0;

    // Keep room for the longest word, so the line never reflows while the words change.
    function reserve() {
      var probe = document.createElement('span');
      probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap';
      word.appendChild(probe);
      var w = 0;
      WORDS.forEach(function (t) { probe.textContent = t; w = Math.max(w, probe.getBoundingClientRect().width); });
      probe.remove();
      word.style.minWidth = Math.ceil(w) + 'px';
    }
    reserve();
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(reserve); }
    addEventListener('resize', reserve);

    function press() {
      [[sp, 'translateY(.07em) scaleY(.95)'], [bar, 'translateY(.045em)']].forEach(function (pair) {
        var el = pair[0], down = pair[1];
        el.animate([{ transform: 'none' }, { transform: down }], { duration: 70, easing: 'cubic-bezier(.3,0,.6,1)', fill: 'forwards' }).finished.then(function () {
          el.animate([{ transform: down }, { transform: 'none' }], { duration: KEY_UP.duration, easing: KEY_UP.easing, fill: 'forwards' });
        }, function () {});
      });
      bar.animate([{ borderColor: BAR }, { borderColor: '#33bfff', offset: .15 }, { borderColor: '#33bfff', offset: .5 }, { borderColor: BAR }], { duration: 800, easing: 'ease' });
    }

    window.glimpseHeadline = function (i, bySpace) {
      if (reduce) { return; }
      if (bySpace) { press(); }
      i = i % WORDS.length;
      if (i === index) { return; }
      index = i;
      // The old word rolls up and out of its own layer; the new one rolls in from below.
      var old = current, from = box.getBoundingClientRect().width;
      old.el.classList.add('gone');
      var outs = old.chars.map(function (ch, k) {
        return ch.animate([{ transform: 'none', opacity: 1, filter: 'blur(0)' }, { transform: 'translateY(-.6em)', opacity: 0, filter: 'blur(3px)' }],
          { duration: 130, delay: k * 6, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' });
      });
      Promise.all(outs.map(function (a) { return a.finished; })).then(function () { old.el.remove(); }, function () { old.el.remove(); });
      current = layer(WORDS[i]);
      box.getAnimations().forEach(function (a) { a.cancel(); });
      var to = box.getBoundingClientRect().width;
      box.animate([{ width: from + 'px' }, { width: to + 'px' }], { duration: WIDTH.duration, easing: WIDTH.easing });
      var lead = 40 + old.chars.length * 3;
      current.chars.forEach(function (ch, k) {
        ch.animate([{ transform: 'translateY(.7em)', opacity: 0, filter: 'blur(3px)' }, { transform: 'none', opacity: 1, filter: 'blur(0)' }],
          { duration: IN.duration, delay: lead + k * 12, easing: IN.easing, fill: 'backwards' });
      });
    };
  })();

  /* ---------- hero carousel ---------- */
  var SLIDES = [
    { file: 'README.md', open: 'Open with TextEdit', cap: 'Markdown, beautifully set.', tail: 'Contents, callouts, maths.' },
    { file: 'trails.sqlite', open: 'Open', cap: 'Databases, no app needed.', tail: 'Every table at a glance.' },
    { file: 'tiles.ts', open: 'Open with Xcode', cap: 'Code, highlighted.', tail: 'Just like your editor.' },
    { file: 'Atlas-1.4.zip', open: 'Open with Archive Utility', cap: 'Look inside any zip.', tail: 'No unzipping.' },
    { file: 'langbiang-scan.ply', open: 'Open', cap: '3D you can spin.', tail: 'Drag to turn it.' }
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

    // Each change: the new preview rises. When Space caused it (the key, the real Space bar or autoplay),
    // the key goes down on the same frame; picking a file by name doesn't press it.
    function show(i, bySpace) {
      cur = (i + SLIDES.length) % SLIDES.length;
      var s = SLIDES[cur];
      if (!first && bySpace && key) {
        key.classList.add('down');
        setTimeout(function () { key.classList.remove('down'); }, 160);
      }
      if (!first && !reduce) {
        // Only start the rise when the last one has finished, so quick picks never snap the window back down.
        var rising = win.getAnimations && win.getAnimations().some(function (a) { return a.animationName === 'pop'; });
        if (!rising) { win.classList.remove('pop'); void win.offsetWidth; win.classList.add('pop'); }
      }
      if (!first && window.glimpseHeadline) { window.glimpseHeadline(cur, bySpace); }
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
      timer = setTimeout(function () { show(cur + 1, true); }, 300);
    });

    function setPaused(p) {
      paused = p;
      stage.classList.toggle('paused', p);
      pp.innerHTML = p ? PLAY : PAUSE;
      pp.setAttribute('aria-label', p ? 'Play' : 'Pause');
      if (!p && reduce) { show(cur + 1, true); }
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

    // The space key on the page works: click it, or press Space while the pointer is over the preview
    // or while the demo fills the screen (as it does on arrival). Once it's scrolled away, Space scrolls the page again.
    if (key) {
      key.addEventListener('click', function () { show(cur + 1, true); });
    }
    var over = false;
    var band = stage.querySelector('.band');
    band.addEventListener('pointerenter', function () { over = true; });
    band.addEventListener('pointerleave', function () { over = false; });
    function inView() {
      var r = stage.getBoundingClientRect(), h = window.innerHeight;
      return r.top < h - 120 && r.bottom > h * 0.5;
    }
    document.addEventListener('keydown', function (e) {
      if (e.key !== ' ' || !(over || inView()) || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      var t = e.target;
      if (t && (t.closest('input, textarea, select, [contenteditable]') || (t.closest('button, a, summary') && !t.closest('[data-pick]')))) return;
      e.preventDefault();
      show(cur + 1, true);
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

  /* ---------- file-type finder ---------- */
  // Real macOS file icons, one per group.
  var GLYPH = { Documents: 'md', Code: 'ts', Data: 'sqlite', Archives: 'zip', Apps: 'ipa', Models: 'ply', Maps: 'kml', Media: 'font' };
  var SHORT = { 'Apps, Installers and Disk Images': 'Apps and installers', '3D Models and Point Clouds': '3D models', 'Fonts, SVG and Subtitles': 'Fonts, SVG and subtitles', 'Code and Text': 'Code and text' };
  var SHOWN = 14;
  // File types people often ask about that macOS already previews itself.
  var APPLE = 'jpg jpeg png gif heic heif webp tiff tif bmp pdf mp3 m4a wav aac aiff flac mp4 mov m4v avi key pages numbers docx doc xlsx xls pptx ppt rtf'.split(' ');

  var tilesEl = document.querySelector('[data-tiles]');
  var q = document.querySelector('[data-q]');
  var answer = document.querySelector('[data-answer]');
  var groups = window.GLIMPSE_TYPES || [];
  var open = {};

  function glyph(id) { return '<img src="/glimpse/icons/' + (GLYPH[id] || 'md') + '.png" alt="" width="40" height="40">'; }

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
      answer.innerHTML = 'macOS already previews <b>' + t + '</b> well, so Glimpse leaves it to Quick Look.';
    } else if (hits) {
      answer.innerHTML = hits + (hits === 1 ? ' file type starts' : ' file types start') + ' with <b>' + t + '</b>.';
    } else {
      answer.innerHTML = 'Not yet. Glimpse doesn’t preview <b>' + t + '</b> files. <a href="mailto:quy.dc98@gmail.com?subject=' +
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

  /* ---------- download: copy the Homebrew command; after a click, say what to do next ---------- */
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    var t = null, live = b.querySelector('.copied');
    b.addEventListener('click', function () {
      var text = b.getAttribute('data-copy');
      var ok = function () {
        b.classList.add('done'); if (live) { live.textContent = 'Copied'; }
        clearTimeout(t); t = setTimeout(function () { b.classList.remove('done'); if (live) { live.textContent = ''; } }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(ok, function () {}); }
      else { var r = document.createRange(); r.selectNodeContents(b.querySelector('code')); var sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); }
    });
  });
  document.querySelectorAll('[data-dl]').forEach(function (a) {
    a.addEventListener('click', function () {
      document.querySelectorAll('[data-dl-meta]').forEach(function (m) {
        m.textContent = 'Downloading. Open the file and drag Glimpse into Applications.';
        m.classList.add('go');
      });
    });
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
