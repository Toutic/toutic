/* === TOUTIC micro-interactions (micro.js) — charge en defer apres script.js === */
(function(){
'use strict';
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var FINE=window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches;
if(RM)return;
document.documentElement.classList.add('tt-js');
function $(s,c){return (c||document).querySelector(s)}
function $$(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))}

/* --- Entree en cascade (IntersectionObserver + veille sur les grilles dynamiques) --- */
function tag(el,i){el.style.setProperty('--i',i);el.classList.add('tt-wait')}
function watchGrid(box){
 if(!box)return;
 var obs=new MutationObserver(function(){
  $$('.pcard,.card,.tcard',box).forEach(function(el,i){
   if(el.dataset.ttSeen)return;el.dataset.ttSeen='1';tag(el,i);
   io.observe(el);
  });
 });
 obs.observe(box,{childList:true});
}
var io=('IntersectionObserver'in window)?new IntersectionObserver(function(es){
 es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('tt-in');io.unobserve(en.target)}});
},{rootMargin:'0px 0px -8% 0px',threshold:.06}):null;
function initReveal(){
 $$('.pcard,.card,.tcard').forEach(function(el,i){if(!el.dataset.ttSeen){el.dataset.ttSeen='1';tag(el,i);if(io)io.observe(el);else el.classList.add('tt-in')}});
 ['grid','featured','dropGrid','related'].forEach(function(id){watchGrid(document.getElementById(id))});
 if(!io)$$('.pcard,.card,.tcard').forEach(function(el){el.classList.add('tt-in')});
 document.body.classList.add('tt-ready');
 requestAnimationFrame(function(){requestAnimationFrame(function(){
  $$('.tt-wait').forEach(function(el){el.classList.add('tt-in')});
 })});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initReveal);else initReveal();

/* --- Onglet glissant : surbrillance qui glisse dans les chips --- */
function moveGlow(box,anim){
 var on=$('.chip.on',box);var glow=$('.chip-glow',box);
 if(!on)return;
 if(!glow){glow=document.createElement('span');glow.className='chip-glow';box.appendChild(glow);}
 var st=getComputedStyle(on);
 glow.style.left=on.offsetLeft+'px';
 glow.style.width=on.offsetWidth+'px';
 glow.style.opacity='1';
}
function initChips(){
 $$('.chips').forEach(function(box){
  var obs=new MutationObserver(function(){requestAnimationFrame(function(){moveGlow(box,false)})});
  obs.observe(box,{childList:true});
  box.addEventListener('click',function(){setTimeout(function(){moveGlow(box,true)},60)});
 });
 requestAnimationFrame(function(){$$('.chips').forEach(function(b){moveGlow(b,false)})});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initChips);else initChips();

/* --- Compteur anime (production de nombres) --- */
function animCount(el){
 if(el.dataset.ttBusy)return;el.dataset.ttBusy='1';
 var txt=el.textContent,m=txt.match(/-?\d[\d\u202f\s.,]*/);if(!m){delete el.dataset.ttBusy;return}
 var raw=m[0].replace(/[\u202f\s]/g,'').replace(',','.');
 var to=parseFloat(raw);if(isNaN(to)){delete el.dataset.ttBusy;return}
 var dec=(raw.split('.')[1]||'').length;
 var from=el.dataset.ttVal!=null?parseFloat(el.dataset.ttVal):Math.max(0,to-Math.max(1,to*0.35));
 el.dataset.ttVal=String(to);
 var t0=null,D=650;
 function step(ts){
  if(!t0)t0=ts;var k=Math.min(1,(ts-t0)/D);k=1-Math.pow(1-k,3);
  var v=from+(to-from)*k;
  var s=v.toFixed(dec).replace('.',',');
  if(dec===0&&to>=1000)s=Math.round(v).toLocaleString('fr-FR');
  el.classList.add('tt-counting');
  el.textContent=txt.replace(m[0],s);
  if(k<1)requestAnimationFrame(step);else{el.textContent=txt;delete el.dataset.ttBusy}
 }
 requestAnimationFrame(step);
}
var COUNT_SEL='#prodCount,#cartTotal,.stat b,#coinsVal,#statCoins';
var countObs=new MutationObserver(function(ms){ms.forEach(function(mu){var t=mu.target.nodeType===3?mu.target.parentElement:mu.target;if(t)animCount(t)})});
function initCounts(){
 $$(COUNT_SEL).forEach(function(el){
  countObs.observe(el,{childList:true,characterData:true,subtree:true});
 });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initCounts);else initCounts();

/* --- Bouton aimante (souris uniquement) --- */
if(FINE){
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){document.body.classList.add('tt-hoverable')});else document.body.classList.add('tt-hoverable');
 var cur=null;
 document.addEventListener('mouseover',function(e){
  var t=e.target&&e.target.closest?e.target.closest('.btn'):null;
  if(cur&&cur!==t){cur.style.transform='';cur=null}
  if(t&&t!==cur){cur=t}
 });
 document.addEventListener('mousemove',function(e){
  if(!cur)return;
  var r=cur.getBoundingClientRect();
  var dx=(e.clientX-(r.left+r.width/2))/r.width,dy=(e.clientY-(r.top+r.height/2))/r.height;
  cur.style.transform='translate('+(dx*8).toFixed(1)+'px,'+(dy*6).toFixed(1)+'px)';
 });
 document.addEventListener('mouseout',function(e){
  if(cur&&(!e.relatedTarget||!e.relatedTarget.closest||!e.relatedTarget.closest('.btn'))){cur.style.transform='';cur=null}
 });
 /* Projecteur souris sur les images produit */
 document.addEventListener('mousemove',function(e){
  var ph=e.target&&e.target.closest?e.target.closest('.pcard .ph'):null;
  if(!ph)return;
  var r=ph.getBoundingClientRect();
  ph.style.setProperty('--mx',((e.clientX-r.left)/r.width*100).toFixed(1)+'%');
  ph.style.setProperty('--my',((e.clientY-r.top)/r.height*100).toFixed(1)+'%');
 });
 /* Survol directionnel : la carte suit le sens d'arrivee du curseur */
 document.addEventListener('mouseover',function(e){
  var c=e.target&&e.target.closest?e.target.closest('.pcard'):null;
  if(!c||c.__ttIn)return;c.__ttIn=true;
  var r=c.getBoundingClientRect();
  var dx=(e.clientX-(r.left+r.width/2))/r.width;
  c.style.setProperty('--dx',(dx*5>0?1:-1)*Math.min(5,Math.abs(dx*10)).toFixed(1)+'px');
 });
 document.addEventListener('mouseout',function(e){
  var c=e.target&&e.target.closest?e.target.closest('.pcard'):null;
  if(c&&(!e.relatedTarget||!e.relatedTarget.closest||!e.relatedTarget.closest('.pcard'))){c.__ttIn=false;c.style.setProperty('--dx','0px')}
 });
}

/* --- Skeletons pendant le chargement du catalogue --- */
function skeletons(){
 setTimeout(function(){
  var g=$('#grid');var note=$('#loadNote');
  if(g&&!g.childElementCount&&(note||true)){
   var n=8,h='';
   for(var i=0;i<n;i++)h+='<div class="skel pcardx"><i class="a"></i><i class="b"></i><i class="c"></i><i class="d"></i></div>';
   g.innerHTML=h;
  }
  var f=$('#featured');
  if(f&&!f.childElementCount){
   var h2='';for(var j=0;j<4;j++)h2+='<div class="skel"><i class="a"></i><i class="b"></i><i class="c"></i><i class="d"></i></div>';
   f.innerHTML=h2;
  }
 },260);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',skeletons);else skeletons();

/* --- Bouton d'envoi : chargement -> succes, relie au toast --- */
var lastSend=null;
document.addEventListener('click',function(e){
 var b=e.target&&e.target.closest?e.target.closest('button[type=submit],.btn.tt-morphable'):null;
 if(b)lastSend=b;
},true);
document.addEventListener('submit',function(e){
 var f=e.target,b=f&&f.querySelector('button[type=submit]');
 if(!b)return;
 lastSend=b;b.classList.add('tt-send');
 setTimeout(function(){if(lastSend===b)lastSend=null},15000);
 var p=0;clearInterval(b.__ttT);
 b.__ttT=setInterval(function(){p=(p+9)%100;if(b.classList.contains('tt-send'))b.style.setProperty('--tt-p',p+'%')},140);
},true);
var toastEl=$('#toast');
if(toastEl){
 new MutationObserver(function(){
  if(!toastEl.classList.contains('show')||!lastSend)return;
  clearInterval(lastSend.__ttT);
  var ok=/envoy|ajout|merci|d\u00e9bloqu|post\u00e9|activ/i.test(toastEl.textContent);
  if(!ok){lastSend.classList.remove('tt-send');lastSend.style.removeProperty('--tt-p');return}
  lastSend.classList.remove('tt-send');lastSend.style.removeProperty('--tt-p');
  var old=lastSend.textContent;
  lastSend.classList.add('tt-done');lastSend.textContent='\u2713 '+old;
  var btn=lastSend;lastSend=null;
  setTimeout(function(){btn.classList.remove('tt-done');btn.textContent=old},2200);
 }).observe(toastEl,{attributes:true,attributeFilter:['class'],childList:true,characterData:true,subtree:true});
}

/* --- Ajout au panier : le bouton se transforme, le lien panier rebondit --- */
document.addEventListener('click',function(e){
 var b=e.target&&e.target.closest?e.target.closest('#addBtn'):null;
 if(!b)return;
 var id=new URLSearchParams(location.search).get('id');
 var cart=[];try{cart=JSON.parse(localStorage.getItem('toutic-cart')||'[]')}catch(err){}
 if(id&&cart.some(function(x){return x.id===id}))return;
 var old=b.textContent;
 b.classList.add('tt-done');b.textContent='\u2713 Dans le panier';
 setTimeout(function(){b.classList.remove('tt-done');b.textContent=old},1800);
 var link=$('#cartLink');
 if(link){link.classList.remove('tt-pop');void link.offsetWidth;link.classList.add('tt-pop')}
},true);
var cl=$('#cartLink');
if(cl){new MutationObserver(function(){cl.classList.remove('tt-pop');void cl.offsetWidth;cl.classList.add('tt-pop')}).observe(cl,{childList:true,characterData:true,subtree:true})}
})();
