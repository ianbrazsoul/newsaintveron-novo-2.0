(function () {
  'use strict';
  /* Pedido sem servidor: o carrinho fica só no navegador de quem visita
     (localStorage) e o pedido sai pelo WhatsApp. Nada é enviado nem guardado em banco. */
  var KEY = 'polo-cart-v1';
  var PHONE = '5500000000000'; /* trocar pelo número real */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function load() { try { var v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} }
  var cart = load();
  var brl = function (n) { return 'R$ ' + n.toFixed(2).replace('.', ','); };
  var count = function () { return cart.reduce(function (a, i) { return a + i.q; }, 0); };
  var total = function () { return cart.reduce(function (a, i) { return a + i.q * i.p; }, 0); };

  /* ---------- Barra fixa ---------- */
  var bar = $('.order');
  var waBase = 'https://wa.me/' + PHONE + '?text=';
  var toastEl = document.createElement('div');
  toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite');
  document.body.appendChild(toastEl);
  var toastT;
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 1800);
  }

  function renderBar(bump) {
    if (!bar) return;
    var n = count();
    bar.innerHTML = '';
    if (!n) {
      var a = document.createElement('a');
      a.className = 'btn'; a.target = '_blank'; a.rel = 'noopener';
      a.href = waBase + encodeURIComponent('Olá! Quero fazer um pedido na POLO.');
      a.textContent = 'Pedir no WhatsApp';
      bar.appendChild(a);
    } else {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'btn has' + (bump ? ' bump' : '');
      b.innerHTML = '<span class="cnt"></span> Meu pedido <span class="sum"></span>';
      $('.cnt', b).textContent = n;
      $('.sum', b).textContent = brl(total());
      b.addEventListener('click', openCart);
      bar.appendChild(b);
    }
  }

  /* ---------- Gaveta do pedido ---------- */
  var dlg = document.createElement('dialog');
  dlg.className = 'cart'; dlg.setAttribute('aria-labelledby', 'cart-t');
  dlg.innerHTML =
    '<div class="cart-h"><h2 class="d" id="cart-t">Meu pedido</h2><button type="button" class="cart-x" aria-label="Fechar pedido">✕</button></div>' +
    '<p class="cart-empty">Seu pedido está vazio. Adicione itens no cardápio.</p>' +
    '<ul class="cart-l"></ul>' +
    '<div class="cart-f">' +
    '<fieldset class="cart-m"><legend>Como vai ser?</legend>' +
    '<label><input type="radio" name="modo" value="Retirada na POLO Centro" checked> Retirada · Centro</label>' +
    '<label><input type="radio" name="modo" value="Retirada na POLO Jardins"> Retirada · Jardins</label>' +
    '<label><input type="radio" name="modo" value="Entrega"> Entrega</label></fieldset>' +
    '<label class="cart-i">Seu nome<input name="nome" autocomplete="name"></label>' +
    '<label class="cart-i">Observações<textarea name="obs" rows="2" placeholder="Sem granulado, calda à parte..."></textarea></label>' +
    '<div class="cart-tot"><span>Total</span><strong></strong></div>' +
    '<a class="btn cart-send" target="_blank" rel="noopener">Enviar pelo WhatsApp</a>' +
    '<button type="button" class="cart-clear">Limpar pedido</button>' +
    '<p class="cart-fine">Preços demonstrativos. O pedido é enviado pelo WhatsApp e não fica guardado em nenhum servidor.</p>' +
    '</div>';
  document.body.appendChild(dlg);

  function message() {
    var modo = ($('input[name=modo]:checked', dlg) || {}).value || '';
    var nome = $('[name=nome]', dlg).value.trim();
    var obs = $('[name=obs]', dlg).value.trim();
    var lines = ['Olá! Quero fazer um pedido na POLO:', ''];
    cart.forEach(function (i) { lines.push(i.q + 'x ' + i.n + ' · ' + brl(i.q * i.p)); });
    lines.push('', 'Total: ' + brl(total()), 'Modo: ' + modo);
    if (modo === 'Entrega') lines.push('Taxa de entrega: combinamos por aqui.');
    if (nome) lines.push('Nome: ' + nome);
    if (obs) lines.push('Obs: ' + obs);
    return lines.join('\n');
  }

  function renderCart() {
    var ul = $('.cart-l', dlg); ul.innerHTML = '';
    cart.forEach(function (i, idx) {
      var li = document.createElement('li');
      li.innerHTML = '<span class="nm"></span><span class="qt"><button type="button" aria-label="Diminuir">−</button><b></b><button type="button" aria-label="Aumentar">+</button></span><span class="pr"></span>';
      $('.nm', li).textContent = i.n;
      $('b', li).textContent = i.q;
      $('.pr', li).textContent = brl(i.q * i.p);
      var bs = $$('button', li);
      bs[0].setAttribute('aria-label', 'Diminuir ' + i.n);
      bs[1].setAttribute('aria-label', 'Aumentar ' + i.n);
      bs[0].addEventListener('click', function () { setQty(idx, i.q - 1); });
      bs[1].addEventListener('click', function () { setQty(idx, i.q + 1); });
      ul.appendChild(li);
    });
    var empty = !cart.length;
    $('.cart-empty', dlg).hidden = !empty;
    $('.cart-f', dlg).hidden = empty;
    $('.cart-tot strong', dlg).textContent = brl(total());
    var send = $('.cart-send', dlg);
    send.href = empty ? '#' : waBase + encodeURIComponent(message());
  }

  function update(bump) { save(); renderBar(bump); renderCart(); }
  function setQty(idx, q) {
    if (q <= 0) cart.splice(idx, 1); else cart[idx].q = Math.min(q, 99);
    update(false);
    if (!cart.length && dlg.open) { var x = $('.cart-x', dlg); x.focus(); }
  }
  function add(name, price) {
    var f = cart.filter(function (i) { return i.n === name; })[0];
    if (f) f.q = Math.min(f.q + 1, 99); else cart.push({ n: name, p: price, q: 1 });
    update(true);
    toast(name + ' adicionado');
  }
  function openCart() { renderCart(); if (!dlg.open) dlg.showModal(); document.documentElement.classList.add('cart-open'); }
  function closeCart() { if (dlg.open) dlg.close(); }

  dlg.addEventListener('close', function () { document.documentElement.classList.remove('cart-open'); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) closeCart(); });
  $('.cart-x', dlg).addEventListener('click', closeCart);
  $('.cart-clear', dlg).addEventListener('click', function () { cart = []; update(false); });
  $$('input,textarea', dlg).forEach(function (el) { el.addEventListener('input', renderCart); });
  $('.cart-send', dlg).addEventListener('click', function (e) { if (!cart.length) e.preventDefault(); });
  window.addEventListener('storage', function (e) { if (e.key === KEY) { cart = load(); renderBar(false); renderCart(); } });

  /* ---------- Botões "+" do cardápio ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button.add');
    if (!b) return;
    var it = b.closest('[data-name]');
    if (!it) return;
    add(it.getAttribute('data-name'), parseInt(it.getAttribute('data-price'), 10) || 0);
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
  });

  /* ---------- Aberto agora ---------- */
  var days = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  function status(el) {
    var h; try { h = JSON.parse(el.getAttribute('data-hours')); } catch (e) { return; }
    var now = new Date(), d = now.getDay(), t = now.getHours() + now.getMinutes() / 60;
    var today = h[d], st = $('.status', el), open = today && t >= today[0] && t < today[1], txt;
    if (open) txt = 'Aberto agora · fecha às ' + today[1] + 'h';
    else if (today && t < today[0]) txt = 'Fechado · abre hoje às ' + today[0] + 'h';
    else {
      var nd = (d + 1) % 7; txt = 'Fechado · abre ' + (nd === (d + 1) % 7 ? 'amanhã' : days[nd]) + ' às ' + (h[nd] || [11])[0] + 'h';
    }
    st.textContent = txt; st.classList.toggle('open', !!open);
  }
  $$('[data-hours]').forEach(status);

  renderBar(false);
  renderCart();
})();
