/* NEW SAINT VÉRON — site.js (sem dependências, funciona via file://) */
(function () {
  'use strict';
  var WHATSAPP = '5548996724536';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Menu mobile ---------- */
  var header = document.getElementById('header');
  var menuBtn = document.getElementById('menuBtn');
  function setMenu(open) {
    if (!header || !menuBtn) return;
    header.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  }
  if (menuBtn) {
    menuBtn.addEventListener('click', function () { setMenu(!header.classList.contains('menu-open')); });
    document.querySelectorAll('#nav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---------- Barra de progresso de rolagem ---------- */
  var bar = document.getElementById('progress');
  if (bar) {
    var pTick = false;
    var paint = function () {
      pTick = false;
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, window.scrollY / h) : 0) + ')';
    };
    window.addEventListener('scroll', function () { if (!pTick) { pTick = true; requestAnimationFrame(paint); } }, { passive: true });
    window.addEventListener('resize', paint);
    paint();
  }

  /* ---------- Carrossel (roda sozinho assim que aparece na tela) ---------- */
  document.querySelectorAll('[data-carousel]').forEach(function (root) {
    var track = root.querySelector('.car-track');
    var slides = Array.prototype.slice.call(root.querySelectorAll('.car-slide'));
    var dotsBox = root.querySelector('.car-dots');
    var pauseBtn = root.querySelector('[data-pause]');
    var viewport = root.querySelector('.car-viewport');
    var dur = parseInt(root.getAttribute('data-autoplay'), 10) || 5200;
    var i = 0, timer = null, startedAt = 0, remaining = dur;
    var userPaused = reduce, inView = false, tabOn = true;
    var dots = [];

    slides.forEach(function (s, k) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'car-dot';
      b.setAttribute('aria-label', 'Ir para o item ' + (k + 1) + ' de ' + slides.length);
      b.addEventListener('click', function () { go(k); });
      dotsBox.appendChild(b); dots.push(b);
    });

    function stop() {
      if (timer) { clearTimeout(timer); timer = null; remaining = Math.max(500, remaining - (Date.now() - startedAt)); }
    }
    function sync() {
      var play = !userPaused && inView && tabOn;
      root.classList.toggle('is-playing', !userPaused);
      root.classList.toggle('is-held', !play);
      track.setAttribute('aria-live', play ? 'off' : 'polite');
      if (play && !timer) { startedAt = Date.now(); timer = setTimeout(function () { timer = null; go(i + 1); }, remaining); }
      if (!play) stop();
    }
    function restartBar() { root.classList.remove('is-playing'); void root.offsetWidth; }
    function go(n) {
      i = (n + slides.length) % slides.length;
      track.style.transform = 'translateX(-' + (i * 100) + '%)';
      slides.forEach(function (s, k) { if (k === i) s.removeAttribute('inert'); else s.setAttribute('inert', ''); });
      dots.forEach(function (d, k) { if (k === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
      stop(); remaining = dur;
      restartBar(); sync();
    }

    root.querySelector('[data-prev]').addEventListener('click', function () { go(i - 1); });
    root.querySelector('[data-next]').addEventListener('click', function () { go(i + 1); });
    if (pauseBtn) {
      if (reduce) { pauseBtn.textContent = 'Reproduzir'; pauseBtn.setAttribute('aria-pressed', 'true'); }
      pauseBtn.addEventListener('click', function () {
        userPaused = !userPaused;
        pauseBtn.textContent = userPaused ? 'Reproduzir' : 'Pausar';
        pauseBtn.setAttribute('aria-pressed', userPaused ? 'true' : 'false');
        if (!userPaused) { remaining = dur; restartBar(); }
        sync();
      });
    }
    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') go(i - 1);
      else if (e.key === 'ArrowRight') go(i + 1);
    });
    document.addEventListener('visibilitychange', function () { tabOn = !document.hidden; sync(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { inView = en[0].isIntersecting; sync(); }, { threshold: 0.3 }).observe(root);
    } else { inView = true; }

    // arrastar / deslizar
    var sx = 0, sy = 0, down = false;
    viewport.addEventListener('pointerdown', function (e) { down = true; sx = e.clientX; sy = e.clientY; });
    viewport.addEventListener('pointerup', function (e) {
      if (!down) return; down = false;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? i + 1 : i - 1);
    });
    viewport.addEventListener('pointercancel', function () { down = false; });

    go(0);
  });

  /* ---------- Entrada suave ao rolar (todas as seções) ---------- */
  var items = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  function showAll() { items.forEach(function (el) { el.classList.add('is-in'); }); }
  if (reduce || !('IntersectionObserver' in window)) {
    showAll();
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { io.observe(el); });
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var vh = window.innerHeight;
        items.forEach(function (el) {
          if (!el.classList.contains('is-in') && el.getBoundingClientRect().top < vh * 0.94) el.classList.add('is-in');
        });
      });
    }, { passive: true });
  }

  /* ---------- Animação de envio (avião de papel) + abrir WhatsApp ---------- */
  function openWhatsApp(url) {
    var w = window.open(url, '_blank');
    if (w) { try { w.opener = null; } catch (e) { /* ok */ } }
    else { window.location.href = url; }          // bloqueador de pop-up: abre na mesma aba
  }
  function sendAnimation(url, returnFocusTo) {
    var total = reduce ? 1000 : 1900;
    var el = document.createElement('div');
    el.className = 'nsv-go';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Enviando sua mensagem');
    el.innerHTML =
      '<div class="nsv-go-flight" aria-hidden="true"><div class="nsv-go-trail"></div>' +
      '<svg class="nsv-go-plane" viewBox="0 0 96 68"><path d="M2 30 94 4 46 40z" fill="#F4824A"/><path d="M46 40 94 4 62 64z" fill="#EF6B2C"/><path d="M46 40 62 64 40 46 36 62z" fill="#B8420F"/></svg></div>' +
      '<div class="nsv-go-msg"><p class="nsv-go-title display" aria-live="polite">Ideia <span>enviada.</span></p><span class="nsv-go-rule" aria-hidden="true"></span>' +
      '<p class="nsv-go-sub">Abrindo o WhatsApp com a sua mensagem…</p></div>' +
      '<button type="button" class="nsv-go-skip">Pular</button>';
    document.body.appendChild(el);
    var skip = el.querySelector('.nsv-go-skip');
    skip.focus();
    var done = false, t = null;
    function finish() {
      if (done) return; done = true; clearTimeout(t);
      document.removeEventListener('keydown', onKey);
      openWhatsApp(url);
      el.classList.add('is-out');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); if (returnFocusTo) returnFocusTo.focus(); }, 320);
    }
    function onKey(e) { if (e.key === 'Escape' || e.key === 'Enter') finish(); }
    skip.addEventListener('click', finish);
    document.addEventListener('keydown', onKey);
    t = setTimeout(finish, total);
  }

  /* ---------- Formulário → WhatsApp ---------- */
  var form = document.getElementById('quote');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.elements.site && form.elements.site.value) return; // honeypot
      var nome = form.elements.nome.value.trim();
      var err = document.getElementById('e-nome');
      if (!nome) {
        err.textContent = 'Diga seu nome para começarmos.';
        form.elements.nome.focus();
        return;
      }
      err.textContent = '';
      var msg = form.elements.msg.value.trim();
      var text = 'Olá! Vim pelo site da New Saint Véron.\n' +
        'Nome: ' + nome + '\n' +
        'Negócio: ' + form.elements.tipo.value + '\n' +
        'Preciso de: ' + form.elements.preciso.value +
        (msg ? '\nProjeto: ' + msg : '');
      var url = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(text);
      sendAnimation(url, form.querySelector('button[type="submit"]'));
    });
  }

  /* ---------- Transição suave entre páginas ---------- */
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#' || /^(mailto:|tel:|https?:)/i.test(href)) return;
    if (a.pathname === location.pathname && a.hash) return;
    if (reduce) return;
    e.preventDefault();
    document.body.classList.add('is-leaving');
    setTimeout(function () { window.location.href = a.href; }, 220);
  });
  window.addEventListener('pageshow', function () { document.body.classList.remove('is-leaving'); });
})();
