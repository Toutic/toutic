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
var io=window.__ttIO=('IntersectionObserver'in window)?new IntersectionObserver(function(es){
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
 /* N'anime que le nombre : les espaces et le libellé autour restent strictement inchangés. */
 var lead=m[0].match(/^\s*/)[0],trail=m[0].match(/\s*$/)[0];
 var core=m[0].slice(lead.length,m[0].length-trail.length);
 if(!/\d/.test(core)){delete el.dataset.ttBusy;return}
 var raw=core.replace(/[\u202f\s]/g,'').replace(',','.');
 var to=parseFloat(raw);if(isNaN(to)){delete el.dataset.ttBusy;return}
 var dec=(raw.split('.')[1]||'').length;
 var from=el.dataset.ttVal!=null?parseFloat(el.dataset.ttVal):Math.max(0,to-Math.max(1,to*0.35));
 /* Ignore les mutations produites par le compteur lui-même une fois la valeur atteinte. */
 if(from===to){delete el.dataset.ttBusy;return}
 el.dataset.ttVal=String(to);
 var t0=null,D=650;
 function step(ts){
  if(!t0)t0=ts;var k=Math.min(1,(ts-t0)/D);k=1-Math.pow(1-k,3);
  var v=from+(to-from)*k;
  var s=v.toFixed(dec).replace('.',',');
  if(dec===0&&to>=1000)s=Math.round(v).toLocaleString('fr-FR');
  el.classList.add('tt-counting');
  el.textContent=txt.slice(0,m.index)+lead+s+trail+txt.slice(m.index+m[0].length);
  if(k<1)requestAnimationFrame(step);else{el.textContent=txt;delete el.dataset.ttBusy}
 }
 requestAnimationFrame(step);
}
var COUNT_SEL='#prodCount,#cartTotal,.stat b,#coinsVal,#statCoins';
/* Les dates, statuts et libellés ne sont pas des compteurs : ne jamais les réécrire. */
var NO_COUNT_SEL='#statSince,#statMember';
var countObs=new MutationObserver(function(ms){ms.forEach(function(mu){var t=mu.target.nodeType===3?mu.target.parentElement:mu.target;if(t)animCount(t)})});
function initCounts(){
 $$(COUNT_SEL).forEach(function(el){
  if(el.matches(NO_COUNT_SEL))return;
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

/* === VAGUE 2 : titres, tilt 3D, progression, ripple, confettis, fondu images === */
(function(){
'use strict';
if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var FINE=window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches;
function $(s,c){return (c||document).querySelector(s)}
function $$(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))}

/* Barre de progression du scroll + nav qui se compacte */
var bar=document.createElement('div');bar.className='tt-progress';document.body.appendChild(bar);
var nav=document.querySelector('nav'),tick=false;
function onScroll(){
 if(tick)return;tick=true;
 requestAnimationFrame(function(){
  var max=document.documentElement.scrollHeight-innerHeight;
  bar.style.width=(max>0?(scrollY/max*100):0)+'%';
  if(nav)nav.classList.toggle('tt-nav-small',scrollY>40);
  tick=false;
 });
}
addEventListener('scroll',onScroll,{passive:true});onScroll();

/* Titres hero : les lettres montent une a une */
function splitChars(el){
 var i=0;
 function walk(n){
  Array.prototype.slice.call(n.childNodes).forEach(function(node){
   if(node.nodeType===3){
    var frag=document.createDocumentFragment();
    node.textContent.split('').forEach(function(ch){
     if(ch===' '){frag.appendChild(document.createTextNode(' '));return}
     var s=document.createElement('span');s.className='tt-ch';s.textContent=ch;
     s.style.setProperty('--d',(i++*0.03)+'s');frag.appendChild(s);
    });
    n.replaceChild(frag,node);
   }else if(node.nodeType===1&&!node.classList.contains('tt-ch'))walk(node);
  });
 }
 walk(el);
}
var HERO_SEL='.hero h1,.hero2 h2,.hero2 h1';
function initHero(){
 $$(HERO_SEL).forEach(splitChars);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initHero);else initHero();

/* Titres de section : memes classes de revelation que les cartes */
function initHeadings(){
 $$('main h2,main h3').forEach(function(el){
  if(el.dataset.ttSeen)return;el.dataset.ttSeen='1';
  if(window.__ttIO){el.classList.add('tt-wait');window.__ttIO.observe(el);}
  else el.classList.add('tt-in');
 });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initHeadings);else initHeadings();
/* pdp (fiche produit) est remplie tard : on la surveille aussi */
(function(){
 var box=document.getElementById('pdp');if(!box)return;
 new MutationObserver(function(){initHeadings()}).observe(box,{childList:true,subtree:true});
})();

/* Tilt 3D des cartes produit (souris uniquement) */
if(FINE){
 var tilted=null;
 document.addEventListener('mouseover',function(e){
  var c=e.target&&e.target.closest?e.target.closest('.pcard'):null;
  if(c&&c!==tilted)tilted=c;
 },true);
 document.addEventListener('mousemove',function(e){
  if(!tilted)return;
  var r=tilted.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return;
  var rx=((e.clientY-(r.top+r.height/2))/r.height*-7).toFixed(2);
  var ry=((e.clientX-(r.left+r.width/2))/r.width*7).toFixed(2);
  tilted.style.transform='perspective(700px) rotateX('+rx+'deg) rotateY('+ry+'deg) translateY(-4px) scale(1.015)';
 });
 document.addEventListener('mouseout',function(e){
  var c=e.target&&e.target.closest?e.target.closest('.pcard'):null;
  if(c&&c===tilted&&(!e.relatedTarget||!e.relatedTarget.closest||!e.relatedTarget.closest('.pcard'))){
   tilted.style.transform='';tilted=null;
  }
 });
}

/* Ripple au clic sur les boutons */
document.addEventListener('click',function(e){
 var b=e.target&&e.target.closest?e.target.closest('.btn'):null;
 if(!b||b.classList.contains('ghost'))return;
 var r=b.getBoundingClientRect(),d=Math.max(r.width,r.height)*2.2;
 var s=document.createElement('span');s.className='tt-ripple';
 s.style.width=s.style.height=d+'px';
 s.style.left=(e.clientX-r.left-d/2)+'px';
 s.style.top=(e.clientY-r.top-d/2)+'px';
 b.appendChild(s);
 setTimeout(function(){if(s.parentNode)s.parentNode.removeChild(s)},650);
});

/* Confettis quand un produit part au panier */
function confetti(b){
 var r=b.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
 var cols=['#ff5c00','#ffb37a','#2fbf71','#ffffff'];
 for(var i=0;i<16;i++){
  var p=document.createElement('span');p.className='tt-conf';
  p.style.background=cols[i%cols.length];
  p.style.left=cx+'px';p.style.top=cy+'px';
  document.body.appendChild(p);
  var a=Math.random()*Math.PI*2,v=60+Math.random()*110;
  p.animate([
   {transform:'translate(-50%,-50%) scale(1)',opacity:1},
   {transform:'translate('+(-50+Math.cos(a)*v)+'px,'+(30+Math.sin(a)*v-40)+'px) rotate('+(Math.random()*360)+'deg) scale(.4)',opacity:0}
  ],{duration:650+Math.random()*350,easing:'cubic-bezier(.22,1,.36,1)'}).onfinish=function(el){return function(){el.parentNode.removeChild(el)}}(p);
 }
}
document.addEventListener('click',function(e){
 var b=e.target&&e.target.closest?e.target.closest('#addBtn'):null;
 if(!b)return;
 var id=new URLSearchParams(location.search).get('id');
 var cart=[];try{cart=JSON.parse(localStorage.getItem('toutic-cart')||'[]')}catch(err){}
 if(id&&cart.some(function(x){return x.id===id}))return;
 confetti(b);
},true);

/* Photos produit : fondu a l'apparition */
function fadeImgs(root){
 $$('.pcard .ph img,.pdp .ph img,.cartitem img',root).forEach(function(img){
  if(img.dataset.ttFade)return;img.dataset.ttFade='1';
  img.classList.add('tt-fadeimg');
  if(img.complete&&img.naturalWidth)img.classList.add('tt-loaded');
  else img.addEventListener('load',function(){img.classList.add('tt-loaded')},{once:true});
 });
}
function initFade(){fadeImgs(document);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initFade);else initFade();
['grid','featured','dropGrid','related','pdp','cartList'].forEach(function(id){
 var box=document.getElementById(id);if(!box)return;
 new MutationObserver(function(){fadeImgs(box)}).observe(box,{childList:true,subtree:true});
});
})();

/* === Vague 3 (17 dec) — inspiree de 4 reels IG : boutons qui repondent, coeur optimiste, article qui file au panier, polaroïd, goutte, avion papier === */
(function(){
'use strict';
if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
function $$(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))}

/* ripple au clic */
document.addEventListener('pointerdown',function(e){
 var b=e.target.closest('.btn,#cartLink');if(!b)return;
 var r=b.getBoundingClientRect();
 var s=document.createElement('span');s.className='tt-ripple';
 s.style.left=(e.clientX-r.left)+'px';s.style.top=(e.clientY-r.top)+'px';
 b.appendChild(s);setTimeout(function(){s.remove()},600);
},{passive:true});

/* coeur "coup de coeur" optimiste (toggle instantane, localStorage) */
var FAV='toutic-fav';
function favs(){try{return JSON.parse(localStorage.getItem(FAV)||'[]')}catch(e){return[]}}
function isFav(id){return favs().indexOf(id)>-1}
function heart(id){
 var b=document.createElement('button');
 b.type='button';b.className='tt-fav'+(isFav(id)?' on':'');
 b.setAttribute('aria-label','Coup de coeur');
 b.textContent=isFav(id)?'♥':'♡';
 b.addEventListener('click',function(ev){
  ev.preventDefault();ev.stopPropagation();
  var f=favs(),i=f.indexOf(id);
  if(i>-1){f.splice(i,1);b.classList.remove('on');b.textContent='♡';toast('Retiré de tes coups de cœur');}
  else{f.push(id);b.classList.add('on');b.textContent='♥';toast('Ajouté à tes coups de cœur !');}
  try{localStorage.setItem(FAV,JSON.stringify(f))}catch(e){}
  b.classList.remove('tt-burst');void b.offsetWidth;b.classList.add('tt-burst');
 });
 return b;
}
function idOfCard(c){
 var a=c.querySelector('a[href*="produit.html?id="]');if(!a)return null;
 var m=/[?&]id=([^&"]+)/.exec(a.getAttribute('href'));
 return m?decodeURIComponent(m[1]):null;
}
function injectHearts(){
 $$('.card,.pcard').forEach(function(c){
  var ph=c.querySelector('.ph');var id=idOfCard(c);
  if(!ph||!id||ph.querySelector('.tt-fav'))return;
  if(getComputedStyle(ph).position==='static')ph.style.position='relative';
  ph.appendChild(heart(id));
 });
}
(function(){
 var t;
 var obs=new MutationObserver(function(){clearTimeout(t);t=setTimeout(injectHearts,80)});
 ['grid','dropGrid','related','featured'].forEach(function(id){
  var el=document.getElementById(id);if(el)obs.observe(el,{childList:true,subtree:true});
 });
 injectHearts();
})();

/* page produit : coeur sur la photo, polaroïd au chargement */
(function(){
 var pdp=document.getElementById('pdp');if(!pdp)return;
 var obs=new MutationObserver(function(){
  var img=pdp.querySelector('.ph img');if(!img||img.dataset.ttPola)return;
  img.dataset.ttPola='1';img.classList.add('tt-pola');setTimeout(function(){img.classList.remove('tt-pola')},950);
  var ph=img.closest('.ph');
  var pid=(new URLSearchParams(location.search)).get('id');
  if(ph&&pid&&!ph.querySelector('.tt-fav')){
   if(getComputedStyle(ph).position==='static')ph.style.position='relative';
   ph.appendChild(heart(pid));
  }
 });
 obs.observe(pdp,{childList:true,subtree:true});
})();

/* clic "Ajouter au panier" : le produit file vers le panier, bouton qui devient "Ajouté !" */
document.addEventListener('click',function(e){
 var add=e.target.closest('#addBtn');if(!add)return;
 var pid=null;
 try{pid=(new URLSearchParams(location.search)).get('id')}catch(e0){}
 var dup=false;
 try{var c=JSON.parse(localStorage.getItem('toutic-cart')||'[]');dup=c.some(function(x){return x.id===pid})}catch(e1){}
 if(!dup){
  var old=add.textContent;
  add.classList.add('tt-ok');add.textContent='✓ Ajouté !';
  setTimeout(function(){add.classList.remove('tt-ok');add.textContent=old},1400);
 }
 var cart=document.getElementById('cartLink');
 var pimg=document.querySelector('#pdp .ph img');
 if(!cart||!pimg)return;
 var r=pimg.getBoundingClientRect(),cr=cart.getBoundingClientRect();
 var cl=document.createElement('img');cl.className='tt-fly';cl.alt='';
 cl.src=pimg.currentSrc||pimg.src;
 cl.style.left=r.left+'px';cl.style.top=r.top+'px';cl.style.width=r.width+'px';cl.style.height=r.height+'px';
 document.body.appendChild(cl);
 var dx=cr.left+cr.width/2-(r.left+r.width/2),dy=cr.top+cr.height/2-(r.top+r.height/2);
 requestAnimationFrame(function(){requestAnimationFrame(function(){
  cl.style.transition='transform .65s cubic-bezier(.5,-.1,.75,.5),opacity .65s ease';
  cl.style.transform='translate('+dx+'px,'+dy+'px) scale(.12) rotate(8deg)';
  cl.style.opacity='.35';
 })});
 setTimeout(function(){
  cl.remove();cart.classList.add('tt-pop');
  setTimeout(function(){cart.classList.remove('tt-pop')},520);
 },660);
},true);

/* goutte orange qui tombe au chargement de la page */
(function(){
 var d=document.createElement('i');d.className='tt-drop';d.setAttribute('aria-hidden','true');
 document.body.appendChild(d);setTimeout(function(){d.remove()},1500);
})();

/* avion papier quand un formulaire part vraiment (tickets, idées club) */
document.addEventListener('submit',function(e){
 var f=e.target;if(!f||!f.name)return;
 if(f.name!=='tickets'&&f.name!=='idees-club')return;
 var ok=true;
 $$('input,textarea',f).forEach(function(el){
  if(el.required||el.name){var v=(el.value||'').trim();if(!v)ok=false;}
 });
 if(!ok)return;
 var r=f.getBoundingClientRect();
 var p=document.createElement('span');p.className='tt-plane';p.textContent='✈';
 p.style.left=(r.left+r.width*0.6)+'px';p.style.top=(r.top+20)+'px';
 document.body.appendChild(p);setTimeout(function(){p.remove()},1150);
},true);

/* === 14. Transitions de pages : sortie animee avant navigation (secours JS), retour cache rebalance === */
try{
 var EXIT_MS=170;
 document.addEventListener('click',function(e){
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  var a=e.target&&e.target.closest?e.target.closest('a'):null;if(!a)return;
  if(a.target&&a.target!=='_self')return;
  if(a.hasAttribute('download'))return;
  var href=a.getAttribute('href')||'';
  if(!href||href.charAt(0)==='#'||/^(mailto|tel|javascript):/i.test(href))return;
  var u;try{u=new URL(a.href,location.href)}catch(err){return}
  if(u.origin!==location.origin)return;
  if(!/\.html($|\?|#)/i.test(u.pathname))return;
  if(a.dataset&&a.dataset.ttNoExit!==undefined)return;
  e.preventDefault();
  document.body.classList.add('tt-exit');
  setTimeout(function(){location.href=a.href},EXIT_MS);
 });
 window.addEventListener('pageshow',function(ev){if(ev.persisted)document.body.classList.remove('tt-exit')});
}catch(err){}

/* === 15. Se reperer : le lien du menu de la page courante est surligne (secours si le HTML oublie class="on") === */
try{
 var here=location.pathname.split('/').pop()||'index.html';
 $$('#navlinks a').forEach(function(a){
  var f=(a.getAttribute('href')||'').split('#')[0];
  if(f===here)a.classList.add('on');
 });
}catch(err){}
})();
