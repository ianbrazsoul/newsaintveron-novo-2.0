(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var con = navigator.connection || {};
  var saveData = !!con.saveData || /2g/.test(con.effectiveType || '');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Menu mobile ---------- */
  var burger = $('#burger'), nav = $('#nav');
  if (burger && nav) {
    var setMenu = function (open) {
      nav.classList.toggle('open', open);
      document.body.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    };
    burger.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); burger.focus(); } });
  }

  /* ---------- Cabeçalho muda ao rolar ---------- */
  var head = $('.site-header');
  if (head) {
    var tick = false;
    var onScroll = function () { head.classList.toggle('scrolled', window.scrollY > 40); tick = false; };
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
    onScroll();
  }

  /* ---------- Texto dividido em letras/palavras ---------- */
  $$('[data-split]').forEach(function (el) {
    var mode = el.getAttribute('data-split');
    var text = el.textContent.replace(/\s+/g, ' ').trim();
    el.textContent = '';
    el.setAttribute('aria-hidden', 'true');
    var i = 0;
    text.split(' ').forEach(function (word, wi, arr) {
      var w = document.createElement('span'); w.className = 'w';
      if (mode === 'words') {
        var s = document.createElement('span'); s.className = 's'; s.style.setProperty('--i', i++); s.textContent = word; w.appendChild(s);
      } else {
        word.split('').forEach(function (ch) {
          var s = document.createElement('span'); s.className = 's'; s.style.setProperty('--i', i++); s.textContent = ch; w.appendChild(s);
        });
      }
      el.appendChild(w);
      if (wi < arr.length - 1) el.appendChild(document.createTextNode(' '));
    });
  });

  /* ---------- Revelar ao rolar ---------- */
  var reveals = $$('.rv, [data-split], .mark');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else { reveals.forEach(function (el) { el.classList.add('in'); }); }

  /* ---------- Abas (cardápio) ---------- */
  $$('[data-tabs]').forEach(function (root) {
    var tabs = $$('[role="tab"]', root);
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
    var activate = function (idx, focus) {
      tabs.forEach(function (t, i) {
        var on = i === idx;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        if (panels[i]) panels[i].hidden = !on;
      });
      if (focus) tabs[idx].focus();
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { activate(i); });
      t.addEventListener('keydown', function (e) {
        var n = tabs.length, k = e.key;
        if (k === 'ArrowRight') { e.preventDefault(); activate((i + 1) % n, true); }
        else if (k === 'ArrowLeft') { e.preventDefault(); activate((i - 1 + n) % n, true); }
        else if (k === 'Home') { e.preventDefault(); activate(0, true); }
        else if (k === 'End') { e.preventDefault(); activate(n - 1, true); }
      });
    });
    var start = tabs.findIndex(function (t) { return t.getAttribute('aria-selected') === 'true'; });
    activate(start < 0 ? 0 : start);
  });

  /* ---------- Vídeos: carregam e tocam só quando precisam ---------- */
  var videos = $$('video[data-src]');
  function ready(v) { v.classList.add('on'); }
  function load(v) {
    if (v.getAttribute('data-loaded')) return;
    v.setAttribute('data-loaded', '1');
    v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
    v.addEventListener('canplay', function () { ready(v); }, { once: true });
    v.src = v.getAttribute('data-src');
    v.load();
  }
  if (!reduce && !saveData && 'IntersectionObserver' in window) {
    var vio = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        var v = x.target;
        if (x.isIntersecting) {
          load(v);
          var p = v.play(); if (p && p.catch) p.catch(function () {});
        } else if (v.getAttribute('data-loaded')) { v.pause(); }
      });
    }, { rootMargin: '150px 0px', threshold: 0.01 });
    var eager = videos.filter(function (v) { return v.hasAttribute('data-eager'); });
    var lazy = videos.filter(function (v) { return !v.hasAttribute('data-eager'); });
    lazy.forEach(function (v) { vio.observe(v); });
    var startEager = function () { eager.forEach(function (v) { vio.observe(v); }); };
    var idle = function () { if ('requestIdleCallback' in window) requestIdleCallback(startEager, { timeout: 1500 }); else setTimeout(startEager, 200); };
    if (document.readyState === 'complete') idle(); else window.addEventListener('load', idle);
    document.addEventListener('visibilitychange', function () {
      videos.forEach(function (v) { if (document.hidden) v.pause(); });
    });
  }

  /* ---------- Parallax leve ---------- */
  var par = $$('[data-parallax]');
  if (par.length && !reduce) {
    var pt = false;
    var run = function () {
      var vh = window.innerHeight;
      par.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        var k = parseFloat(el.getAttribute('data-parallax')) || 0.1;
        el.style.transform = 'translate3d(0,' + Math.round((r.top + r.height / 2 - vh / 2) * -k) + 'px,0)';
      });
      pt = false;
    };
    window.addEventListener('scroll', function () { if (!pt) { pt = true; requestAnimationFrame(run); } }, { passive: true });
    run();
  }

  /* ---------- Transição de página (fallback sem View Transitions) ---------- */
  if (document.documentElement.classList.contains('js-trans') && !reduce) {
    var cur = document.createElement('div');
    cur.className = 'curtain nt'; cur.setAttribute('aria-hidden', 'true');
    cur.innerHTML = 'VÉRA';
    document.body.appendChild(cur);
    var arrived = false;
    try { arrived = !!sessionStorage.getItem('veramix-t'); sessionStorage.removeItem('veramix-t'); } catch (e) {}
    if (arrived) {
      cur.classList.add('cover');
      document.documentElement.classList.remove('arriving');
      void cur.offsetWidth;
      setTimeout(function () {
        cur.classList.remove('nt'); cur.classList.remove('cover'); cur.classList.add('out');
        setTimeout(function () { cur.classList.add('nt'); cur.classList.remove('out'); }, 700);
      }, 60);
    } else { document.documentElement.classList.remove('arriving'); }
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target && a.target !== '_self') return;
      var u = new URL(a.href, location.href);
      if (u.origin !== location.origin || u.pathname === location.pathname) return;
      e.preventDefault();
      cur.classList.remove('nt'); cur.classList.add('cover');
      setTimeout(function () {
        try { sessionStorage.setItem('veramix-t', '1'); } catch (x) {}
        location.href = u.href;
      }, 560);
    });
    window.addEventListener('pageshow', function (e) {
      if (e.persisted) { cur.classList.add('nt'); cur.classList.remove('cover'); document.documentElement.classList.remove('arriving'); }
    });
  }

  /* ---------- Formulários (demonstração: valida e confirma) ---------- */
  $$('form[data-form]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!f.checkValidity()) { f.reportValidity(); return; }
      var ok = $('.ok', f); if (ok) ok.classList.add('show');
      f.reset();
    });
  });
})();
