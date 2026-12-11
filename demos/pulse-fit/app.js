(function(){
  'use strict';
  // Menu mobile
  var b=document.getElementById('burger'),m=document.getElementById('mmenu');
  if(b&&m){
    var toggle=function(o){m.classList.toggle('open',o);b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Fechar menu':'Abrir menu');b.textContent=o?'✕':'☰';};
    b.addEventListener('click',function(){toggle(!m.classList.contains('open'));});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&m.classList.contains('open')){toggle(false);b.focus();}});
  }

  // Formulários (sem backend: validação e confirmação visual)
  document.querySelectorAll('form[data-form]').forEach(function(f){
    f.addEventListener('submit',function(e){
      e.preventDefault();
      if(!f.checkValidity()){f.reportValidity();return;}
      f.querySelector('.ok').classList.add('show');
      f.reset();
    });
  });

  // Geolocalização
  var geo=document.getElementById('geo'),st=document.getElementById('loc-status');
  if(geo&&st){geo.addEventListener('click',function(){
    if(!navigator.geolocation){st.textContent='Localização indisponível.';return;}
    st.textContent='...';
    navigator.geolocation.getCurrentPosition(function(){st.textContent='Localização obtida.';},function(){st.textContent='Não foi possível obter a localização.';});
  });}

  // Animação de entrada (só opacidade/transform: barato para a GPU)
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var els=document.querySelectorAll('.rv');
  if('IntersectionObserver' in window&&!reduce){
    var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target);}});},{threshold:.1,rootMargin:'0px 0px -40px 0px'});
    els.forEach(function(el){io.observe(el);});
  }else{els.forEach(function(el){el.classList.add('in');});}

  // Vídeo de fundo: carrega DEPOIS que a página ficou pronta, para não atrasar nada.
  // Vídeo agora tem ~1 MB, então toca também no celular (mude para false para desativar lá).
  var VIDEO_NO_CELULAR=true;
  var box=document.getElementById('bgbox');
  if(!box||reduce)return;
  var con=navigator.connection||{};
  var economiza=con.saveData||/2g/.test(con.effectiveType||'');
  var celular=window.matchMedia('(max-width: 767px)').matches;
  if(economiza||(celular&&!VIDEO_NO_CELULAR))return;

  function iniciar(){
    var v=document.createElement('video');
    v.muted=true;v.loop=true;v.playsInline=true;v.autoplay=true;v.preload='auto';
    v.setAttribute('aria-hidden','true');v.tabIndex=-1;
    v.src=box.getAttribute('data-src');
    v.addEventListener('canplay',function(){
      try{var t=parseFloat(sessionStorage.getItem('pf-t')||'0');if(t&&v.duration){v.currentTime=t%v.duration;}}catch(e){}
      v.classList.add('on');
      var p=v.play();if(p&&p.catch)p.catch(function(){document.addEventListener('click',function(){v.play();},{once:true});});
    },{once:true});
    box.appendChild(v);

    // Proteção automática: se o aparelho não consegue manter ~25 fps com o vídeo,
    // congela o vídeo em um quadro estático (custo zero) para a página não travar.
    var congelado=false;
    function congelar(){congelado=true;v.pause();}
    function vigiar(){
      var d=[],ult=0,ini=0;
      function f(t){
        if(!ini)ini=t;
        if(ult&&!document.hidden){var x=t-ult;if(x<250)d.push(x);}
        ult=t;
        if(t-ini<5000&&!congelado)requestAnimationFrame(f);
        else if(d.length>20){d.sort(function(a,b){return a-b;});if(d[Math.floor(d.length/2)]>40)congelar();}
      }
      requestAnimationFrame(f);
    }
    v.addEventListener('playing',function(){setTimeout(vigiar,800);},{once:true});
    // Pausa quando a aba está escondida (economiza CPU/bateria) e guarda o ponto do vídeo
    document.addEventListener('visibilitychange',function(){if(document.hidden)v.pause();else if(!congelado)v.play().catch(function(){});});
    window.addEventListener('pagehide',function(){try{sessionStorage.setItem('pf-t',v.currentTime);}catch(e){}});
  }
  function quandoOcioso(){if('requestIdleCallback' in window)requestIdleCallback(iniciar,{timeout:2000});else setTimeout(iniciar,300);}
  if(document.readyState==='complete')quandoOcioso();else window.addEventListener('load',quandoOcioso);
})();
