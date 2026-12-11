(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  // ---- theme
  var stored = null;
  try { stored = localStorage.getItem('theme'); } catch (e) {}
  var qs = new URLSearchParams(location.search);
  var theme = qs.get('theme') === 'light' || qs.get('theme') === 'dark' ? qs.get('theme') : (stored || 'dark');
  applyTheme(theme);
  var toggle = $('#themeToggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
    });
  }
  function applyTheme(t, persist) {
    root.setAttribute('data-theme', t);
    if (persist) { try { localStorage.setItem('theme', t); } catch (e) {} }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#05060a' : '#f5f6f9');
    if (toggle) {
      toggle.setAttribute('aria-pressed', t === 'light' ? 'true' : 'false');
      toggle.setAttribute('aria-label', t === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
    }
  }

  // ---- header state + scroll progress + active section
  var header = $('#siteHeader');
  var bar = $('#progressBar');
  var navLinks = $$('.nav-link');
  var sections = navLinks.map(function (a) {
    var id = a.getAttribute('data-nav');
    return id ? document.getElementById(id) : null;
  });
  var ticking = false;
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-stuck', y > 6);
    if (bar) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? Math.min(100, (y / h) * 100) : 0) + '%';
    }
    var current = -1;
    sections.forEach(function (s, i) { if (s && s.offsetTop - 140 <= y) current = i; });
    navLinks.forEach(function (a, i) { a.classList.toggle('is-active', i === current); });
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  // ---- mobile menu
  var menuBtn = $('#menuBtn'), menu = $('#mobileMenu');
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', function () {
      var open = menu.hasAttribute('hidden');
      if (open) menu.removeAttribute('hidden'); else menu.setAttribute('hidden', '');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    $$('a', menu).forEach(function (a) {
      a.addEventListener('click', function () {
        menu.setAttribute('hidden', ''); menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ---- reveal
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  // ---- rotating identities
  var rot = $('#rotator');
  if (rot && !reduce) {
    var ids = ['AI Engineer', 'Product Builder', 'Entrepreneurial Technologist', 'Forward Deployed Engineer', 'Creative Problem Solver'];
    var idx = 0;
    setInterval(function () {
      idx = (idx + 1) % ids.length;
      rot.classList.add('is-out');
      setTimeout(function () { rot.textContent = ids[idx]; rot.classList.remove('is-out'); }, 320);
    }, 3200);
  }

  // ---- counters
  var counted = false;
  function runCounters() {
    if (counted) return; counted = true;
    $$('.stat-value').forEach(function (el) {
      var raw = el.getAttribute('data-count') || el.textContent;
      var m = raw.match(/^([\d,.]+)(.*)$/);
      if (!m) return;
      var target = parseFloat(m[1].replace(/,/g, ''));
      if (!isFinite(target) || reduce) return;
      var suffix = m[2] || '';
      var start = performance.now(), dur = 1100;
      function frame(t) {
        var p = Math.min(1, (t - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        var val = Math.round(target * eased);
        el.textContent = val.toLocaleString('en-US') + suffix;
        if (p < 1) requestAnimationFrame(frame);
        else el.textContent = raw;
      }
      el.textContent = '0' + suffix;
      requestAnimationFrame(frame);
    });
  }
  var stats = $('.stat-grid');
  if (stats && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) runCounters(); });
    }, { threshold: 0.3 }).observe(stats);
  }

  // ---- expertise tabs
  var nodes = $$('.node');
  nodes.forEach(function (n) {
    n.addEventListener('click', function () {
      nodes.forEach(function (x) { x.classList.remove('is-active'); x.setAttribute('aria-selected', 'false'); });
      n.classList.add('is-active'); n.setAttribute('aria-selected', 'true');
      $$('.expertise-panel').forEach(function (p) { p.classList.remove('is-active'); });
      var panel = document.getElementById('panel-' + n.getAttribute('data-cat'));
      if (panel) panel.classList.add('is-active');
    });
  });

  // ---- project filter + search
  var grid = $('#projectGrid');
  if (grid) {
    var cards = $$('.project-card', grid);
    var chips = $$('.chip');
    var search = $('#projectSearch');
    var empty = $('#projectEmpty');
    var activeFilter = 'All';
    function apply() {
      var q = (search && search.value || '').trim().toLowerCase();
      var shown = 0;
      cards.forEach(function (c) {
        var okStatus = activeFilter === 'All' || c.getAttribute('data-status') === activeFilter;
        var okText = !q || (c.getAttribute('data-search') || '').indexOf(q) !== -1;
        var show = okStatus && okText;
        c.classList.toggle('is-hidden', !show);
        if (show) shown++;
      });
      if (empty) empty.hidden = shown !== 0;
    }
    chips.forEach(function (ch) {
      ch.addEventListener('click', function () {
        chips.forEach(function (x) { x.classList.remove('is-active'); });
        ch.classList.add('is-active');
        activeFilter = ch.getAttribute('data-filter');
        apply();
      });
    });
    if (search) search.addEventListener('input', apply);
    var reset = $('#projectReset');
    if (reset) reset.addEventListener('click', function () {
      activeFilter = 'All'; chips.forEach(function (x, i) { x.classList.toggle('is-active', i === 0); });
      if (search) search.value = ''; apply();
    });
    // pointer glow
    cards.forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect();
        c.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
      });
    });
  }

  // ---- copy email
  $$('#copyEmail').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var email = btn.getAttribute('data-email');
      var done = function () {
        var old = btn.textContent;
        btn.textContent = 'Copied';
        setTimeout(function () { btn.textContent = old; }, 1800);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(email).then(done, function () {});
    });
  });

  // ---- contact form (static site: opens the mail client, no data leaves the page)
  var form = $('#contactForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var note = $('#formNote');
      var name = form.name.value.trim(), email = form.email.value.trim();
      var subject = form.subject.value.trim(), message = form.message.value.trim();
      var bad = [];
      [['name', name], ['email', email], ['subject', subject], ['message', message]].forEach(function (p) {
        var field = form.querySelector('[name="' + p[0] + '"]').closest('.field');
        var ok = p[1].length > 0;
        if (p[0] === 'email') ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
        field.classList.toggle('has-error', !ok);
        if (!ok) bad.push(p[0]);
      });
      if (bad.length) {
        note.className = 'form-note is-error';
        note.textContent = 'Check the highlighted fields: ' + bad.join(', ') + '.';
        return;
      }
      var to = 'maharshibandari979@gmail.com';
      var body = message + '\n\n' + name + '\n' + email;
      window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      note.className = 'form-note is-ok';
      note.textContent = 'Opening your email client with the message ready. If nothing opens, email ' + to + ' directly.';
    });
  }

  // ---- year
  var y = $('#year'); if (y) y.textContent = new Date().getFullYear();

  // ---- site base (empty for a root deploy, '/repo' for a GitHub project page)
  var P = (document.querySelector('meta[name="site-base"]') || {}).content || '';
  P = P.replace(/\/$/, '');

  // ---- command palette
  var palette = $('#palette'), input = $('#paletteInput'), list = $('#paletteList');
  var commands = [
    { title: 'Home', group: 'Go', href: P + '/' },
    { title: 'About', group: 'Go', href: P + '/#about' },
    { title: 'Journey', group: 'Go', href: P + '/#journey' },
    { title: 'Expertise', group: 'Go', href: P + '/#expertise' },
    { title: 'Projects', group: 'Go', href: P + '/#projects' },
    { title: 'Products', group: 'Go', href: P + '/#products' },
    { title: 'Mindset', group: 'Go', href: P + '/#mindset' },
    { title: 'AI Lab', group: 'Go', href: P + '/#lab' },
    { title: 'Contact', group: 'Go', href: P + '/#contact' },
    { title: 'Recruiter view', group: 'Page', href: P + '/recruiter/' },
    { title: 'Switch theme', group: 'Action', action: 'theme' },
    { title: 'Copy email address', group: 'Action', action: 'copy' }
  ];
  var selected = 0, results = commands;
  function render(q) {
    q = (q || '').toLowerCase();
    results = commands.filter(function (c) { return !q || c.title.toLowerCase().indexOf(q) !== -1 || c.group.toLowerCase().indexOf(q) !== -1; });
    if (q) {
      var extra = (window.__searchIndex || []).filter(function (c) {
        return c.title.toLowerCase().indexOf(q) !== -1;
      }).map(function (c) { return { title: c.title, group: c.group, href: c.href }; });
      extra.forEach(function (e) { if (!results.some(function (r) { return r.title === e.title; })) results.push(e); });
    }
    selected = 0;
    list.innerHTML = results.map(function (c, i) {
      return '<li role="option" aria-selected="' + (i === 0) + '" data-i="' + i + '">' + c.title + '<span>' + c.group + '</span></li>';
    }).join('') || '<li aria-disabled="true">No matches<span></span></li>';
  }
  function openPalette() {
    if (!palette) return;
    palette.removeAttribute('hidden');
    input.value = '';
    if (!window.__searchIndex) {
      fetch(P + '/assets/search-index.json').then(function (r) { return r.json(); })
        .then(function (d) { window.__searchIndex = d; }).catch(function () {});
    }
    render('');
    setTimeout(function () { input.focus(); }, 20);
  }
  function closePalette() { if (palette) palette.setAttribute('hidden', ''); }
  function run(item) {
    if (!item) return;
    closePalette();
    if (item.action === 'theme') { applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true); return; }
    if (item.action === 'copy') {
      if (navigator.clipboard) navigator.clipboard.writeText('maharshibandari979@gmail.com');
      return;
    }
    window.location.href = item.href;
  }
  if (palette) {
    var openBtn = $('#cmdOpen');
    if (openBtn) openBtn.addEventListener('click', openPalette);
    input.addEventListener('input', function () { render(input.value); });
    palette.addEventListener('click', function (e) { if (e.target === palette) closePalette(); });
    list.addEventListener('click', function (e) {
      var li = e.target.closest('li[data-i]');
      if (li) run(results[+li.getAttribute('data-i')]);
    });
    document.addEventListener('keydown', function (e) {
      var isOpen = !palette.hasAttribute('hidden');
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault(); isOpen ? closePalette() : openPalette(); return;
      }
      if (!isOpen) return;
      if (e.key === 'Escape') { closePalette(); return; }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        selected = (selected + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % Math.max(1, results.length);
        $$('li[data-i]', list).forEach(function (li, i) { li.setAttribute('aria-selected', String(i === selected)); });
        var cur = list.querySelector('[aria-selected="true"]');
        if (cur) cur.scrollIntoView({ block: 'nearest' });
        return;
      }
      if (e.key === 'Enter') { e.preventDefault(); run(results[selected]); }
    });
  }

  // ---- constellation
  var canvas = $('#constellation');
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var w = 0, h = 0, nodes = [], pointer = { x: -999, y: -999 }, visible = true;
    var COLORS = ['53,230,255', '91,140,255', '167,139,250'];
    function size() {
      var r = canvas.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = Math.floor(w * dpr); canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.max(22, Math.min(64, Math.round(w * h / 26000)));
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * w, y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.18, vy: (Math.random() - 0.5) * 0.18,
          r: 0.9 + Math.random() * 1.7,
          c: COLORS[i % COLORS.length]
        });
      }
      if (reduce) draw();
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < nodes.length; i++) {
        var a = nodes[i];
        for (var j = i + 1; j < nodes.length; j++) {
          var b = nodes[j];
          var dx = a.x - b.x, dy = a.y - b.y;
          var d2 = dx * dx + dy * dy;
          if (d2 < 20000) {
            var alpha = (1 - d2 / 20000) * 0.35;
            ctx.strokeStyle = 'rgba(120,160,255,' + alpha.toFixed(3) + ')';
            ctx.lineWidth = 0.6;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        var pdx = a.x - pointer.x, pdy = a.y - pointer.y;
        var pd = Math.sqrt(pdx * pdx + pdy * pdy);
        if (pd < 160) {
          ctx.strokeStyle = 'rgba(53,230,255,' + (0.30 * (1 - pd / 160)).toFixed(3) + ')';
          ctx.lineWidth = 0.7;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(pointer.x, pointer.y); ctx.stroke();
        }
        ctx.fillStyle = 'rgba(' + a.c + ',0.85)';
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
      }
    }
    function tick() {
      if (!visible) { requestAnimationFrame(tick); return; }
      nodes.forEach(function (n) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
      });
      draw();
      requestAnimationFrame(tick);
    }
    window.addEventListener('resize', function () { clearTimeout(window.__ct); window.__ct = setTimeout(size, 180); });
    window.addEventListener('pointermove', function (e) {
      var r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top;
    }, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(canvas);
    }
    size();
    if (!reduce) requestAnimationFrame(tick);
  }
})();
