(function(){'use strict';
var r=matchMedia('(prefers-reduced-motion:reduce)').matches;
var b=document.getElementById('burger'),m=document.getElementById('mm');
function tg(o){m.classList.toggle('open',o);b.setAttribute('aria-expanded',o);document.body.style.overflow=o?'hidden':'';}
if(b&&m){b.addEventListener('click',function(){tg(true)});m.querySelector('.cl').addEventListener('click',function(){tg(false)});document.addEventListener('keydown',function(e){if(e.key==='Escape')tg(false)});}
var io=new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.12});
document.querySelectorAll('.rv').forEach(function(e){io.observe(e)});
var px=document.getElementById('px');
if(px&&!r){addEventListener('scroll',function(){var y=scrollY;if(y<innerHeight*1.2)px.style.transform='translateY('+y*.18+'px) scale(1.04)'},{passive:true})}
// video sob demanda: so carrega perto da tela; respeita economia de dados e "reduzir movimento"
var con=navigator.connection||{};var eco=con.saveData||/2g/.test(con.effectiveType||'');
var mob=matchMedia('(max-width:820px)').matches;
var wb=document.querySelector('.wa');
function wv(){if(wb)wb.classList.toggle('hide',scrollY<innerHeight*.7);}
wv();addEventListener('scroll',wv,{passive:true});
var vids=[].slice.call(document.querySelectorAll('video[data-d]')),tk=false;
function chk(){tk=false;if(r||eco)return;vids.forEach(function(v){var b=v.getBoundingClientRect(),on=b.bottom>-250&&b.top<innerHeight+250;
 if(on){if(!v.getAttribute('src')){v.src=mob?v.dataset.m:v.dataset.d;}if(v.paused)v.play().catch(function(){});}
 else if(!v.paused){v.pause();}});}
function req(){if(!tk){tk=true;requestAnimationFrame(chk);}}
addEventListener('scroll',req,{passive:true});addEventListener('resize',req);addEventListener('pageshow',req);
setTimeout(chk,150);setTimeout(chk,1200);
document.addEventListener('visibilitychange',function(){if(document.hidden)vids.forEach(function(v){v.pause()});else req();});
// demonstracao de checkout (sem pagamento, sem cartao, sem dados)
var dlg=document.getElementById('dlg');
if(dlg){var s1=dlg.querySelector('.s1'),s2=dlg.querySelector('.s2'),cur=null;
 document.querySelectorAll('.pick').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();cur={n:a.dataset.plan,p:a.dataset.price};
  dlg.querySelectorAll('.pn').forEach(function(x){x.textContent=cur.n});dlg.querySelectorAll('.pp').forEach(function(x){x.textContent=cur.p});
  s1.hidden=false;s2.hidden=true;dlg.showModal();})});
 // Animacao do checkout: figura fazendo levantamento terra + barra que ganha anilhas.
 // ATENCAO (site real): a animacao so cobre a ESPERA. "Pago" so aparece depois que o
 // servidor confirmar o pagamento com o provedor (webhook assinado). Aqui e simulacao: termina sozinha.
 var svg=document.getElementById('lift'),proc=dlg.querySelector('.proc'),res=dlg.querySelector('.res'),st=dlg.querySelector('.st'),plates=dlg.querySelectorAll('.pb .p'),tm=[];
 function clr(){tm.forEach(clearTimeout);tm=[];}
 function say(t,n){st.textContent=t;[].forEach.call(plates,function(p){p.classList.remove('on')});
  [].forEach.call(plates,function(p){if(+p.className.match(/p(\d)/)[1]<=n)p.classList.add('on');});}
 function finish(){say('Pronto.',3);proc.hidden=true;res.hidden=false;var b=res.querySelector('.btn');if(b)b.focus();}
 dlg.addEventListener('close',clr);
 dlg.querySelector('.ok').addEventListener('click',function(){clr();s1.hidden=true;s2.hidden=false;proc.hidden=false;res.hidden=true;
  dlg.querySelector('.wl').href='https://wa.me/5548996724536?text='+encodeURIComponent('Oi! Quero saber mais sobre o plano '+cur.n);
  if(r){svg.pauseAnimations();svg.setCurrentTime(0);say('Simulando…',3);tm.push(setTimeout(finish,400));return;}
  say('Montando seu plano…',1);
  [].forEach.call(svg.querySelectorAll('animate,animateTransform'),function(a){a.beginElement();});
  tm.push(setTimeout(function(){say('Conferindo valores…',2)},1000));
  tm.push(setTimeout(function(){say('Finalizando…',3)},2000));
  tm.push(setTimeout(finish,3100));});
 dlg.querySelectorAll('.x').forEach(function(x){x.addEventListener('click',function(){dlg.close()})});
 dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});}
// formulario vira mensagem de WhatsApp (nada e enviado a servidor nenhum)
var f=document.getElementById('wf');
if(f){f.addEventListener('submit',function(e){e.preventDefault();var n=f.nome.value.trim().slice(0,60),o=f.obj.value,h=f.hor.value;
 var t='Oi! Meu nome é '+n+'. Quero marcar uma aula experimental ('+o+', de preferência '+h+').';
 window.open('https://wa.me/5548996724536?text='+encodeURIComponent(t),'_blank','noopener');});}
})();
