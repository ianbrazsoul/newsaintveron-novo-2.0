/* Selo de demonstração — aparece em todos os sites do portfólio da New Saint Véron */
(function () {
  'use strict';
  var me = document.currentScript;
  if (!me) return;
  var home = me.src.replace(/demos\/_demo-badge\.js.*$/, 'index.html#trabalhos');
  var st = document.createElement('style');
  st.textContent =
    '.nsv-demo{position:fixed;left:12px;bottom:12px;z-index:2147483000;display:flex;align-items:stretch;font:600 12px/1.2 system-ui,-apple-system,"Segoe UI",Arial,sans-serif;color:#F3F0E8;background:#1F2522;box-shadow:0 10px 26px rgba(0,0,0,.35);max-width:calc(100vw - 24px)}' +
    '.nsv-demo span{padding:10px 12px;letter-spacing:.06em;text-transform:uppercase}' +
    '.nsv-demo b{color:#EF6B2C;font-weight:800}' +
    '.nsv-demo a{display:flex;align-items:center;padding:0 14px;background:#EF6B2C;color:#1F2522;text-decoration:none;font-weight:800;letter-spacing:.08em;text-transform:uppercase;white-space:nowrap}' +
    '.nsv-demo a:hover{background:#F3F0E8}' +
    '.nsv-demo a:focus-visible{outline:3px solid #F3F0E8;outline-offset:-3px}' +
    '@media(max-width:520px){.nsv-demo span small{display:none}}';
  document.head.appendChild(st);
  var el = document.createElement('div');
  el.className = 'nsv-demo';
  el.setAttribute('role', 'note');
  el.innerHTML = '<span><b>Site de demonstração</b> <small>· feito pela New Saint Véron, não é uma empresa real</small></span><a href="' + home + '">← Portfólio</a>';
  document.body.appendChild(el);
})();
