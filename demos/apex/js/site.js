// Número de demonstração (empresa fictícia). Troque aqui para atualizar todos os links.
const APEX_WHATSAPP = '5511999990000';
const apexWhatsAppUrl = (text) => `https://wa.me/${APEX_WHATSAPP}?text=${encodeURIComponent(text)}`;

// Animação de confirmação: um carro cruza a tela e, em seguida, abre o WhatsApp.
// Dura ~1,6 s, pode ser pulada e respeita "reduzir movimento" do sistema.
const apexConfirm = (url) => {
  if (document.querySelector('.apex-go')) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const overlay = document.createElement('div');
  overlay.className = 'apex-go' + (reduce ? ' is-reduced' : '');
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Pedido enviado');
  overlay.innerHTML = `
    <div class="apex-go-lane" aria-hidden="true">
      <div class="apex-go-car">
        <span class="apex-go-trail"></span>
        <svg viewBox="0 0 300 76" width="100%" focusable="false" style="overflow:visible">
          <defs>
            <linearGradient id="apexBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2f48"/><stop offset=".55" stop-color="#0b1626"/><stop offset="1" stop-color="#05080d"/></linearGradient>
            <linearGradient id="apexBeam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9fdcff" stop-opacity=".95"/><stop offset="1" stop-color="#0099ff" stop-opacity="0"/></linearGradient>
            <linearGradient id="apexGlass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0a1626"/><stop offset=".6" stop-color="#16314f"/><stop offset="1" stop-color="#0a1626"/></linearGradient>
          </defs>
          <path d="M292 49 L392 38 L392 62 L292 54 Z" fill="url(#apexBeam)"/>
          <path d="M10 56 L10 46 C10 43 13 42 18 41 L26 34 L40 33 L44 38 C54 30 64 22 86 18 C106 14 130 14 148 18 L192 36 C212 41 238 44 266 47 C284 49 296 52 296 56 L296 59 L10 59 Z" fill="url(#apexBody)" stroke="#0099ff" stroke-width="1.7" stroke-linejoin="round"/>
          <path d="M92 36 C100 24 112 19 130 19 C140 19 148 21 154 24 L186 36 Z" fill="url(#apexGlass)" stroke="#0099ff" stroke-opacity=".55" stroke-width="1"/>
          <path d="M116 44 C124 41 136 40 150 40 L144 47 C134 47 124 48 112 49 Z" fill="#02050a" stroke="#0099ff" stroke-opacity=".6" stroke-width="1"/>
          <path d="M96 37 L98 56 M184 38 C190 44 192 50 192 56" fill="none" stroke="#0099ff" stroke-opacity=".28" stroke-width="1"/>
          <path d="M212 44 C236 47 262 50 290 53" fill="none" stroke="#0099ff" stroke-opacity=".45" stroke-width="1"/>
          <path d="M266 47 C280 48 291 50 294 53 L270 51 Z" fill="#dff4ff"/>
          <path d="M10 45 L24 42" stroke="#ff2d2d" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M260 59 L300 59" stroke="#0099ff" stroke-width="2" stroke-linecap="round"/>
          <g class="apex-go-wheel"><circle cx="66" cy="59" r="14" fill="#05080d" stroke="#0099ff" stroke-width="1.8"/><circle cx="66" cy="59" r="8" fill="none" stroke="#0099ff" stroke-width="1.2"/><path d="M66 51 V67 M58 59 H74 M60.3 53.3 L71.7 64.7 M71.7 53.3 L60.3 64.7" stroke="#0099ff" stroke-width="1"/></g>
          <g class="apex-go-wheel"><circle cx="232" cy="59" r="14" fill="#05080d" stroke="#0099ff" stroke-width="1.8"/><circle cx="232" cy="59" r="8" fill="none" stroke="#0099ff" stroke-width="1.2"/><path d="M232 51 V67 M224 59 H240 M226.3 53.3 L237.7 64.7 M237.7 53.3 L226.3 64.7" stroke="#0099ff" stroke-width="1"/></g>
        </svg>
      </div>
    </div>
    <div class="apex-go-message">
      <span class="apex-go-check" aria-hidden="true">✓</span>
      <strong>Pedido enviado.</strong>
      <span>Abrindo o WhatsApp com a mensagem pronta…</span>
    </div>
    <button class="apex-go-skip" type="button">Pular</button>`;
  document.body.appendChild(overlay);
  const skip = overlay.querySelector('.apex-go-skip');
  skip.focus();

  let finished = false;
  let timer = 0;
  const finish = () => {
    if (finished) return;
    finished = true;
    clearTimeout(timer);
    const tab = window.open(url, '_blank');
    if (tab) { tab.opener = null; } else { window.location.href = url; }
    overlay.classList.add('is-leaving');
    setTimeout(() => overlay.remove(), 350);
  };
  skip.addEventListener('click', finish);
  timer = setTimeout(finish, reduce ? 900 : 1600);
};

(() => {
  document.querySelectorAll('[data-wa]').forEach((link) => {
    link.href = apexWhatsAppUrl(link.dataset.wa);
    link.target = '_blank';
    link.rel = 'noopener';
  });
  // Botões de pacote: animação antes de abrir o WhatsApp.
  document.querySelectorAll('.service-cta[data-wa], .service-feature-cta[data-wa]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      apexConfirm(link.href);
    });
  });
})();

// Entrada suave ao rolar e contagem de números. Desligadas com "reduzir movimento".
(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;

  const selectors = [
    '.section-copy', '.services-head', '.service-card', '.process-heading', '.process-step',
    '.comparison-head', '.comparison-stage', '.gallery-heading', '.gallery-carousel',
    '.reviews-head', '.review-card', '.quote-intro', '.quote-form-wrap', '.visit-item',
    '.contact-main', '.contact-aside',
    '.services-intro-grid > *', '.service-feature-visual', '.service-feature-copy',
    '.guidance-grid > *', '.services-final-inner', '.principles-heading', '.principle-row',
    '.manifesto-main', '.approach-heading', '.approach-content', '.about-final-inner',
    '.gallery-intro-grid > *', '.gallery-collection-head', '.gallery-tile', '.gallery-cta-inner',
    '.contact-method-grid > *', '.contact-last .shell', '.subpage-hero-inner'
  ];
  const targets = [...document.querySelectorAll(selectors.join(','))];
  targets.forEach((el) => {
    const siblings = [...el.parentElement.children].filter((c) => c.matches(selectors.join(',')));
    el.style.setProperty('--d', `${Math.min(siblings.indexOf(el), 4) * 0.09}s`);
    el.classList.add('reveal');
  });

  const countUp = (el) => {
    const end = parseFloat(el.dataset.count);
    const decimals = Number(el.dataset.decimals || 0);
    const fmt = (v) => v.toLocaleString('pt-BR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    const start = performance.now();
    const duration = 1300;
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      el.textContent = fmt(end * (1 - Math.pow(1 - t, 3)));
      if (t < 1) requestAnimationFrame(tick);
    };
    el.textContent = fmt(0);
    requestAnimationFrame(tick);
  };

  const show = (el) => {
    if (el.classList.contains('is-in')) return;
    el.classList.add('is-in');
    el.querySelectorAll('[data-count]').forEach(countUp);
    io.unobserve(el);
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => { if (entry.isIntersecting) show(entry.target); });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  targets.forEach((el) => io.observe(el));

  // Rede de segurança: se o observador atrasar, a rolagem revela o que já passou da base da tela.
  let pending = false;
  const sweep = () => {
    pending = false;
    const limit = window.innerHeight * 0.94;
    targets.forEach((el) => { if (el.getBoundingClientRect().top < limit) show(el); });
  };
  window.addEventListener('scroll', () => {
    if (pending) return;
    pending = true;
    setTimeout(sweep, 120);
  }, { passive: true });
})();

(() => {
  const stage = document.getElementById('comparison-stage');
  const range = document.getElementById('comparison-range');
  if (!stage || !range) return;
  const update = () => stage.style.setProperty('--split', `${range.value}%`);
  range.addEventListener('input', update);
  update();
})();

(() => {
  const dialog = document.getElementById('gallery-dialog');
  const dialogImage = document.getElementById('gallery-dialog-image');
  const closeButton = dialog?.querySelector('.gallery-dialog-close');
  if (!dialog || !dialogImage || !closeButton) return;

  document.querySelectorAll('[data-gallery-image]').forEach((item) => {
    item.addEventListener('click', () => {
      dialogImage.src = item.dataset.galleryImage;
      dialogImage.alt = item.dataset.galleryAlt || '';
      if (typeof dialog.showModal === 'function') dialog.showModal();
    });
  });

  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
})();

(() => {
  const track = document.getElementById('gallery-track');
  const items = track ? [...track.querySelectorAll('.gallery-item')] : [];
  const dots = [...document.querySelectorAll('.gallery-dot')];
  const arrows = [...document.querySelectorAll('[data-gallery-direction]')];
  if (!track || !items.length) return;

  const goTo = (index) => {
    const safeIndex = Math.max(0, Math.min(items.length - 1, index));
    track.scrollTo({ left: items[safeIndex].offsetLeft - items[0].offsetLeft, behavior: 'smooth' });
  };

  arrows.forEach((arrow) => {
    arrow.addEventListener('click', () => {
      const active = dots.findIndex((dot) => dot.classList.contains('is-active'));
      goTo(active + Number(arrow.dataset.galleryDirection));
    });
  });

  dots.forEach((dot) => {
    dot.addEventListener('click', () => goTo(Number(dot.dataset.galleryIndex)));
  });

  let scrollFrame = 0;
  track.addEventListener('scroll', () => {
    if (window.matchMedia('(min-width: 761px)').matches) return;
    cancelAnimationFrame(scrollFrame);
    scrollFrame = requestAnimationFrame(() => {
      const trackCenter = track.getBoundingClientRect().left + track.clientWidth / 2;
      let closest = 0;
      let distance = Infinity;
      items.forEach((item, index) => {
        const rect = item.getBoundingClientRect();
        const currentDistance = Math.abs((rect.left + rect.width / 2) - trackCenter);
        if (currentDistance < distance) { distance = currentDistance; closest = index; }
      });
      dots.forEach((dot, index) => {
        const active = index === closest;
        dot.classList.toggle('is-active', active);
        if (active) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
    });
  }, { passive: true });
})();

(() => {
  const form = document.getElementById('quote-form');
  const result = document.getElementById('quote-result');
  const summary = document.getElementById('quote-summary');
  const copyButton = document.getElementById('quote-copy');
  const copyStatus = document.getElementById('quote-copy-status');
  if (!form || !result || !summary || !copyButton || !copyStatus) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const lines = [
      'Olá! Vim pelo site da APEX e quero um orçamento.',
      '',
      `Nome: ${data.get('name')}`,
      `WhatsApp: ${data.get('phone')}`,
      `Veículo: ${data.get('vehicle')}`,
      `Ano / modelo: ${data.get('year') || 'Não informado'}`,
      `Serviço: ${data.get('service')}`,
      `Detalhes: ${data.get('details') || 'Não informado'}`
    ];
    summary.value = lines.join('\n');
    result.hidden = false;
    copyStatus.textContent = '';
    result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    apexConfirm(apexWhatsAppUrl(summary.value));
  });

  copyButton.addEventListener('click', async () => {
    summary.focus();
    summary.select();
    try {
      await navigator.clipboard.writeText(summary.value);
      copyStatus.textContent = 'Resumo copiado.';
    } catch (error) {
      copyStatus.textContent = 'Selecione e copie o resumo acima.';
    }
  });
})();

// Transição suave ao trocar de página: escurece rápido e navega. Desligada com "reduzir movimento".
(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href]');
    if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
    const url = new URL(link.href, location.href);
    if (url.protocol !== location.protocol || url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search) return;
    event.preventDefault();
    document.body.classList.add('is-leaving');
    setTimeout(() => { location.href = url.href; }, 220);
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) document.body.classList.remove('is-leaving');
  });
})();