const CATS=['Tech','Déco','Gaming','Mode','Digital & Créa'];
const TT_SITE_BASE=document.currentScript?new URL('.',document.currentScript.src):new URL('.',location.href);
function toast(msg){const t=document.getElementById('toast');if(!t)return;t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2600);}
function cartItems(){return JSON.parse(localStorage.getItem('toutic-cart')||'[]');}
function saveCart(c){localStorage.setItem('toutic-cart',JSON.stringify(c));updateCartLink();}
function cartCount(){return cartItems().length;}
function updateCartLink(){const l=document.getElementById('cartLink');if(l)l.textContent='Panier ('+cartCount()+')';}
function initials(n){return n.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();}
function statusLabel(s){if(!s)return '';const m={'Expédié par le fournisseur':'Expédition depuis l\'Europe'};return m[s]||s;}
function priceNum(p){const n=parseFloat(String(p.price||'0').replace(',','.'));return isNaN(n)?0:n;}
function priceLabel(p){const s=String(p&&p.price!=null?p.price:'');return /[€$£]|EUR|USD|GBP/i.test(s)?s:(s?s+' €':s);}

// ---- Membres & drops (phase 2 : accès membre 1h avant) ----
const TT_SB_URL='https://zjzfvouillxlamgqhrnw.supabase.co',TT_SB_KEY='sb_publishable_80rYlEVTHqI7pZ-GBXqTEg_KlLL1V4y';
let __sb=null,__member=null;
function sbClient(){if(!__sb&&window.supabase){try{__sb=supabase.createClient(TT_SB_URL,TT_SB_KEY)}catch(e){}}return __sb;}
async function isMember(){if(__member!==null)return __member;const c=sbClient();if(!c){__member=false;return false}
 try{const {data:{user}}=await c.auth.getUser();__member=!!user}catch(e){__member=false}
 return __member;}
let __plus=null;
async function isPlus(){if(__plus!==null)return __plus;const c=sbClient();if(!c){__plus=false;return false}
 try{const {data:{user}}=await c.auth.getUser();if(!user){__plus=false;return false}
  const {data:p}=await c.from('profiles').select('plus_until').eq('id',user.id).single();
  const u=p&&p.plus_until?Date.parse(p.plus_until):0;__plus=u>Date.now();
 }catch(e){__plus=false}
 return __plus;}
const EARLY_MS=3600000;
function dropState(p){if(!p.drop_at)return null;const at=Date.parse(p.drop_at);if(isNaN(at))return null;
 const n=Date.now();if(n>=at)return{s:'open',at};if(n>=at-EARLY_MS)return{s:'early',at};return{s:'soon',at};}
function sameDay(a,b){return a.toDateString()===b.toDateString();}
function fmtHour(ts){const d=new Date(ts),t=new Date(),dem=new Date(Date.now()+86400000);
 const j=sameDay(d,t)?"aujourd\u2019hui":sameDay(d,dem)?"demain":d.toLocaleDateString('fr-FR',{weekday:'long'});
 return j+' à '+d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});}
function fmtCountdown(ms){ms=Math.max(0,ms);const h=Math.floor(ms/3600000),m=Math.floor(ms%3600000/60000);
 return (h?h+' h ':'')+m+' min';}
function dropUnlocked(id){try{return localStorage.getItem('toutic-pass-'+id)==='1'}catch(e){return false}}
function unlockDrop(id){try{localStorage.setItem('toutic-pass-'+id,'1')}catch(e){}}
function dropCard(p,acc){
 const ds=acc.ds,access=acc.access,locked=acc.locked;
 const badge=access==='member'?'DROP · MEMBRES':'DROP';
 const info=locked
  ?(ds.s==='early'
    ?'<b>Les membres y sont d\u00e9j\u00e0.</b> Connecte-toi pour ouvrir maintenant · public '+fmtHour(ds.at)
    :'Acc\u00e8s membres '+fmtHour(ds.at-EARLY_MS)+' · public '+fmtHour(ds.at))
  :'Ouverture pour tous : '+fmtHour(ds.at);
 const target=ds.s==='early'&&!locked?ds.at:(ds.s==='early'?ds.at-EARLY_MS:ds.at);
 return '<a class="pcard" href="produit.html?id='+encodeURIComponent(p.id)+'">'
  +'<div class="ph">'+productMedia(p)+'<span class="badge">'+badge+'</span></div>'
  +'<div class="body"><h4>'+p.name+'</h4><p class="desc">'+info+(locked?'<br><span class="dropcd" data-at="'+target+'">'+fmtCountdown(target-Date.now())+'</span>':'')+'</p>'
  +'<div class="row"><span class="price">'+priceLabel(p)+'</span></div></div></a>';
}
function sortProducts(items){
 const pop=items.filter(p=>(p.pop||0)>0).sort((a,b)=>(b.pop||0)-(a.pop||0));
 const rest=items.filter(p=>!(p.pop>0)).map(p=>({p:p,k:Math.random()*(1+priceNum(p))})).sort((a,b)=>a.k-b.k).map(x=>x.p);
 return pop.concat(rest);
}
function productMedia(p){
 const src=p.img?(/^https?:\/\//i.test(p.img)?p.img:'https://raw.githubusercontent.com/toutic/toutic-catalog/main/'+String(p.img).replace(/^\/+/,'')):'';
 return src?'<img src="'+src+'" alt="'+p.name+'" loading="lazy">':'<div class="digi">'+initials(p.name)+'</div>';
}
function productUrl(p){return new URL('produit.html?id='+encodeURIComponent(p.id),TT_SITE_BASE).href;}
function backInit(){
 if(location.pathname.endsWith('/')||location.pathname.endsWith('index.html'))return;
 const b=document.createElement('button');b.id='backBtn';b.className='backbtn';b.textContent='← Retour';
 b.addEventListener('click',()=>{let same=false;try{same=document.referrer&&new URL(document.referrer).host===location.host}catch(e){}
 if(same)history.back();else location.href='index.html';});
 document.body.appendChild(b);}

const CACHE_KEY='toutic-catalog-v2',CACHE_TTL=600000;
function readCache(){try{const c=JSON.parse(localStorage.getItem(CACHE_KEY)||'null');if(c&&Date.now()-c.t<CACHE_TTL&&Array.isArray(c.d)&&c.d.length)return c.d;}catch(e){}return null;}
function writeCache(d){try{localStorage.setItem(CACHE_KEY,JSON.stringify({t:Date.now(),d:d}));}catch(e){}}
async function loadCatalog(){
 const fresh=readCache();if(fresh)return fresh;
 try{const r=await fetch('https://raw.githubusercontent.com/toutic/toutic-catalog/main/products.json',{cache:'no-store'});if(r.ok){const d=await r.json();writeCache(d);return d;}}catch(e){}
 try{const sb=sbClient();if(sb){const{data:bk,error:be}=await sb.from('catalogue_backup').select('id,name,cat,price,descr,img,pop,status,type,drop_at');if(!be&&bk&&bk.length){const d=bk.map(x=>({id:x.id,name:x.name,cat:x.cat,price:x.price,desc:x.descr,img:x.img,pop:x.pop,status:x.status,type:x.type,drop_at:x.drop_at}));writeCache(d);return d;}}}catch(e){}
 try{const r=await fetch('/api/products');if(r.ok)return await r.json();}catch(e){}
 const r=await fetch('products.json');return await r.json();
}
async function loadProducts(){
 const items=sortProducts(await loadCatalog());
 const ln=document.getElementById('loadNote');if(ln)ln.remove();
 const grid=document.getElementById('grid');
 const chipsBox=document.getElementById('chips');
 if(chipsBox){
  const cats=['all'];
  items.forEach(p=>{if(!cats.includes(p.cat))cats.push(p.cat);});
  // catégories votées par la communauté (10 votes minimum) en bout de fil
 try{const sb=sbClient();if(sb){const r=await sb.from('categories').select('name,votes').gte('votes',10).order('votes',{ascending:false}).limit(4);
  if(!r.error&&r.data)r.data.forEach(x=>{if(x.name&&!cats.includes(x.name))cats.push(x.name)});}}catch(e){}
  chipsBox.innerHTML=cats.map((c,i)=>'<button class="chip'+(i===0?' on':'')+'" data-filter="'+(c==='all'?'all':c.replace(/"/g,'&quot;'))+'">'+(c==='all'?'Tout':c)+'</button>').join('');
 }
 let filter='all';let query='';
 const search=document.getElementById('search');
 if(search)search.addEventListener('input',()=>{query=search.value.trim().toLowerCase();render();});
 function bindChips(){
  const chips=document.querySelectorAll('.chip');
  chips.forEach(c=>c.addEventListener('click',()=>{chips.forEach(x=>x.classList.remove('on'));c.classList.add('on');filter=c.dataset.filter;render();}));
 }
 bindChips();
 async function render(){
  const member=await isMember();
  grid.innerHTML='';
  const shown=items.filter(p=>(filter==='all'||p.cat===filter)&&(!query||p.name.toLowerCase().includes(query)||(p.desc||'').toLowerCase().includes(query)||(p.cat||'').toLowerCase().includes(query)));
  if(!shown.length){grid.innerHTML='<p class="note">Aucun produit ne correspond à ta recherche.</p>';return;}
  shown.forEach(p=>{
   const ds=dropState(p);
   const el=document.createElement('article');el.className='pcard';
   if(ds&&ds.s!=='open'){
    const pass=dropUnlocked(p.id);
    const card=dropCard(p,{ds:ds,access:member?'member':(pass?'pass':null),locked:!(ds.s==='early'&&(member||pass))});
    el.innerHTML=card.replace('<a class="pcard" href','<a class="pcard" style="grid-column:1/-1" href');
   }else{
    el.innerHTML='<div class="ph">'+productMedia(p)+'<span class="badge">'+p.cat+'</span></div>'
     +'<div class="body"><h4>'+p.name+'</h4><p class="desc">'+p.desc+'</p>'
     +'<span class="pill">'+statusLabel(p.status)+'</span>'
     +'<div class="row"><span class="price">'+priceLabel(p)+'</span></div>'
     +'<a class="btn wide" href="'+productUrl(p)+'">Voir le produit</a></div>';
   }
   grid.appendChild(el);
  });
 }
 render();window.__products=items;
 renderDrops(items);
}
function ttSeed(s){var h=0;for(var i=0;i<s.length;i++)h=(Math.imul(h,31)+s.charCodeAt(i))>>>0;return h;}
function ttPickWeighted(a,seed,n){
 var rnd=(function(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};})(seed);
 var pool=a.slice(),out=[];
 while(out.length<n&&pool.length){
  var tot=0;pool.forEach(function(x){tot+=(Number(x.pop)||5)+1;});
  var r=rnd()*tot,acc=0,pick=pool[0];
  for(var i=0;i<pool.length;i++){acc+=(Number(pool[i].pop)||5)+1;if(r<=acc){pick=pool[i];break;}}
  out.push(pool.splice(pool.indexOf(pick),1)[0]);
 }
 return out;}
async function loadRelated(cur){
 const box=document.getElementById('related');if(!box)return;
 const all=(await loadCatalog()).filter(x=>x.id!==cur.id);
 const allCat=all.filter(x=>x.cat===cur.cat);
 let pool=ttPickWeighted(allCat,ttSeed(cur.id),4);
 if(pool.length<4)pool=pool.concat(ttPickWeighted(all.filter(x=>!pool.some(y=>y.id===x.id)),ttSeed(cur.id+'b'),4-pool.length));
 if(!pool.length)return;
 box.innerHTML='<h3 style="margin-bottom:12px">Dans le même esprit</h3><div class="grid tight">'
  +pool.map(p=>'<a class="pcard" href="'+productUrl(p)+'">'
   +'<div class="ph">'+productMedia(p)+'<span class="badge">'+p.cat+'</span></div>'
   +'<div class="body"><h4>'+p.name+'</h4><div class="row"><span class="price">'+priceLabel(p)+'</span></div></div></a>').join('')
  +'</div>';
}
async function loadHome(){
 const items=await loadCatalog();
 const count=document.getElementById('prodCount');
 if(count)count.textContent=items.length+' produits en ligne, de nouveaux arrivent chaque jour.';
 const total=document.getElementById('homeProductTotal');
 if(total)total.textContent=items.length;
 const box=document.getElementById('featured');if(!box)return;
 const top=sortProducts(items.filter(p=>{const d=dropState(p);return !d||d.s==='open';})).slice(0,4);
 box.innerHTML=top.map(p=>'<a class="pcard" href="'+productUrl(p)+'">'
  +'<div class="ph">'+productMedia(p)+'<span class="badge">'+p.cat+'</span></div>'
  +'<div class="body"><h4>'+p.name+'</h4><div class="row"><span class="price">'+priceLabel(p)+'</span></div></div></a>').join('');
}
async function renderCart(){
 const list=document.getElementById('cartList');if(!list)return;
 const items=await loadCatalog();
 const rows=cartItems().map(x=>items.find(p=>p.id===x.id)).filter(Boolean);
 const empty=document.getElementById('cartEmpty');const formBox=document.getElementById('orderBox');const tb=document.getElementById('cartTotalBox');
 if(!rows.length){list.innerHTML='';empty.style.display='block';formBox.style.display='none';if(tb)tb.style.display='none';return;}
 empty.style.display='none';formBox.style.display='block';if(tb)tb.style.display='block';
 let total=0;
 list.innerHTML=rows.map(p=>{let pr=parseFloat(p.price.replace(',','.'));if(isNaN(pr))pr=0;total+=pr;
  return '<div class="cartitem">'+(p.img?'<img src="'+p.img+'" alt="">':'<div class="digi digism">'+initials(p.name)+'</div>')
   +'<div class="nm"><b>'+p.name+'</b><br><span class="tag">'+p.cat+' · '+statusLabel(p.status)+'</span></div>'
   +'<span class="pr">'+priceLabel(p)+'</span><button data-remove="'+p.id+'">Retirer</button></div>';}).join('');
 const digitalOnly=rows.length&&rows.every(p=>/digital/i.test(p.cat||''));
 const plus=await isPlus();
 const port=(!digitalOnly&&!plus)?4.99:0;
 const grand=total+port;
 const portLine=port>0
  ?'<div class="total" style="font-size:14px"><span>Port (France) — <a href="plus.html" style="color:var(--acc)">offert avec TOUTIC+</a></span><span>'+port.toFixed(2).replace('.',',')+' €</span></div>'
  :(digitalOnly?'':'<div class="total" style="font-size:14px;color:var(--ok)"><span>Port (France) — offert, merci TOUTIC+</span><span>0,00 €</span></div>');
 if(tb)tb.innerHTML=portLine+'<div class="total"><span>Total</span><span id="cartTotal">'+grand.toFixed(2).replace('.',',')+' €</span></div>';
 const tot=document.getElementById('cartTotal');if(tot)tot.textContent=grand.toFixed(2).replace('.',',')+' €';
}
document.addEventListener('click',e=>{
 const r=e.target.closest('[data-remove]');
 if(r){saveCart(cartItems().filter(x=>x.id!==r.dataset.remove));renderCart();}
});
function menuInit(){
 const links=document.querySelector('.navlinks');
 if(!links)return;
 if(!links.id)links.id='navlinks';
 let btn=document.getElementById('menuBtn');
 if(!btn){
  btn=document.createElement('button');
  btn.id='menuBtn';btn.type='button';btn.setAttribute('aria-label','Menu');btn.textContent='☰';
  links.parentNode.insertBefore(btn,links);
 }
 btn.setAttribute('aria-controls',links.id);btn.setAttribute('aria-expanded','false');
 const setOpen=open=>{links.classList.toggle('open',open);btn.setAttribute('aria-expanded',String(open));};
 btn.addEventListener('click',e=>{e.stopPropagation();setOpen(!links.classList.contains('open'));});
 links.addEventListener('click',e=>{if(e.target.closest('a'))setOpen(false);});
 document.addEventListener('click',e=>{if(!links.contains(e.target)&&!btn.contains(e.target))setOpen(false);});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')setOpen(false);});
}
menuInit();updateCartLink();backInit();
async function orderSubmit(e){
 e.preventDefault();
 const prenom=document.getElementById('f-prenom').value.trim();const email=document.getElementById('f-email').value.trim();
 if(!prenom||!email){toast('Remplis ton prénom et ton email');return;}
 const items=await loadCatalog();
 const rows=cartItems().map(x=>items.find(p=>p.id===x.id)).filter(Boolean);
 if(!rows.length){toast('Ton panier est vide');return;}
 let total=0;rows.forEach(p=>{let pr=parseFloat(p.price.replace(',','.'));if(!isNaN(pr))total+=pr;});
 const digitalOnly=rows.every(p=>/digital/i.test(p.cat||''));
 const plus=await isPlus();
 const port=(!digitalOnly&&!plus)?4.99:0;
 total+=port;
 const ref='CMD-'+Date.now().toString(36).toUpperCase();
 const payUrl='https://halopays.base44.app/pay/toutic-commande?montant='+total.toFixed(2)+'&src=toutic&ref='+ref;
 const payload=rows.map(p=>({ref:ref,prenom:prenom,email:email,produit_id:p.id,produit_name:p.name,quantite:1,montant:(parseFloat(String(p.price).replace(',','.'))||0),statut:'nouveau',lien_paiement:payUrl}));
 try{const r=await fetch(TT_SB_URL+'/rest/v1/commandes',{method:'POST',headers:{'apikey':TT_SB_KEY,'Content-Type':'application/json'},body:JSON.stringify(payload)});if(!r.ok)console.warn('commande non enregistree',r.status);}catch(err){}
 saveCart([]);renderCart();
 toast('Commande envoyée ! On te redirige vers le paiement...');
 window.location.href=payUrl;
}
document.addEventListener('submit',async e=>{
 const f=e.target;
 if(f.id==='orderForm'){orderSubmit(e);return;}
 if(f.name==='tickets'){e.preventDefault();
  const nom=(f.querySelector('[name=nom]')||{}).value||'';const email=(f.querySelector('[name=email]')||{}).value||'';
  const sujet=(f.querySelector('[name=sujet]')||{}).value||'';const message=(f.querySelector('[name=message]')||{}).value||'';
  if(!nom||!email||!message){toast('Remplis ton nom, ton email et ton message');return;}
  try{const r=await fetch(TT_SB_URL+'/rest/v1/tickets',{method:'POST',headers:{'apikey':TT_SB_KEY,'Content-Type':'application/json'},body:JSON.stringify({nom:nom,email:email,sujet:sujet,message:message})});if(!r.ok)throw new Error(r.status);}catch(err){toast("Impossible d'envoyer le ticket, réessaie");return;}
  f.reset();toast('Ticket envoyé ! On te répond par email.');return;}
 if(f.name==='idees-club'){e.preventDefault();
  const pseudo=(f.querySelector('[name=pseudo]')||{}).value||'';const idee=(f.querySelector('[name=idee]')||{}).value||'';
  if(!pseudo||!idee){toast('Remplis ton pseudo et ton idée');return;}
  try{const r=await fetch(TT_SB_URL+'/rest/v1/idees_club',{method:'POST',headers:{'apikey':TT_SB_KEY,'Content-Type':'application/json'},body:JSON.stringify({pseudo:pseudo,idee:idee})});if(!r.ok)throw new Error(r.status);}catch(err){toast("Impossible d'envoyer l'idée, réessaie");return;}
  f.reset();toast('Idée postée sur le mur !');return;}
});

async function renderDrops(items){
 const sec=document.getElementById('dropSection');if(!sec)return;
 const member=await isMember();
 const drops=items.filter(p=>{const d=dropState(p);return d&&d.s!=='open';});
 if(!drops.length){sec.style.display='none';return;}
 sec.style.display='block';
 const grid=document.getElementById('dropGrid');
 grid.innerHTML=drops.map(p=>{const ds=dropState(p);const pass=dropUnlocked(p.id);
  return dropCard(p,{ds:ds,access:member?'member':(pass?'pass':null),locked:!(ds.s==='early'&&(member||pass))});}).join('');
 const note=document.getElementById('dropNote');
 if(note)note.innerHTML=member?'Tu es membre : les drops s\u2019ouvrent pour toi une heure avant tout le monde.':'Les membres connect\u00e9s ouvrent les drops une heure avant tout le monde. Pas membre ? Tu peux d\u00e9bloquer un drop seul pour 1,50 \u20ac sur sa page. Ou <a href="membres.html">devenir membre</a>, c\u2019est gratuit.';
}
setInterval(()=>{const g=document.getElementById('dropGrid');
 if(g)g.querySelectorAll('.dropcd').forEach(el=>{el.textContent=fmtCountdown(Number(el.dataset.at)-Date.now());});},30000);


/* Compteur de visites TOUTIC (Supabase) — mode privé :
   le propriétaire du site n'est pas compté. 3 couches :
   1) activation par lien secret ?fo=1 (drapeau local + cookie 1 an)
   2) chaque nouvel identifiant visiteur créé en mode privé est ajouté à la table visites_exclues (Supabase)
   3) si connecté en tant que propriétaire (compte membre), le mode privé s'active tout seul
   Le compteur nocturne retire aussi les vid de visites_exclues (filet de sécurité). */
(function(){
  try{
    var K='toutic_vid';
    var v=localStorage.getItem(K);
    if(!v){v=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():('v-'+Date.now()+'-'+Math.random().toString(36).slice(2));localStorage.setItem(K,v);}
    var SB='https://zjzfvouillxlamgqhrnw.supabase.co/rest/v1',KEY='sb_publishable_80rYlEVTHqI7pZ-GBXqTEg_KlLL1V4y';
    var OWNER='e2218b79-561d-4e53-b700-fc7aa09f6e77';
    function exclu(src){
      try{fetch(SB+'/visites_exclues?on_conflict=vid',{method:'POST',headers:{'apikey':KEY,'Content-Type':'application/json','Prefer':'resolution=ignore-duplicates,return=minimal'},body:JSON.stringify({vid:v,source:src})}).catch(function(){});}catch(e){}
    }
    function activer(src){
      try{localStorage.setItem('toutic_priv','1');}catch(e){}
      try{document.cookie='toutic_priv=1;max-age=31536000;path=/;SameSite=Lax';}catch(e){}
      exclu(src);
      if(window.toast)toast('Mode privé activé : tes visites ne comptent plus');
    }
    try{
      var u=new URL(location.href);
      if(u.searchParams.get('fo')==='1'){
        u.searchParams.delete('fo');
        try{history.replaceState(null,'',u.pathname+u.search);}catch(e){}
        if(localStorage.getItem('toutic_priv')!=='1')activer('lien');
      }
    }catch(e){}
    var priv=false;
    try{priv=localStorage.getItem('toutic_priv')==='1';}catch(e){}
    var cookie=/(?:^|;\s*)toutic_priv=1(?:;|$)/.test(document.cookie);
    if(priv||cookie){exclu('auto');return;}
    try{
      if(window.sbClient){var sbx=sbClient();if(sbx){sbx.auth.getUser().then(function(r){
        if(r&&r.data&&r.data.user&&r.data.user.id===OWNER)activer('membre');
      }).catch(function(){});}}
    }catch(e){}
    /* Visite réelle : comptée seulement si le visiteur reste 10 s ou plus. */
    /* Attribution de la source (tt1) : origine du referrer + utm_source/medium/campaign,
       premier contact conservé pour toute la session (sessionStorage). Aucun champ personnel. */
    setTimeout(function(){
      try{
        var t={};
        try{var rr=(document.referrer||'');if(rr){t.r=new URL(rr).origin;}}catch(e){}
        try{var uu=new URL(location.href);
          var us=(uu.searchParams.get('utm_source')||'').trim().slice(0,40);
          var um=(uu.searchParams.get('utm_medium')||'').trim().slice(0,40);
          var uc=(uu.searchParams.get('utm_campaign')||'').trim().slice(0,60);
          if(us)t.us=us;if(um)t.um=um;if(uc)t.uc=uc;
        }catch(e){}
        var ref=((typeof document!=='undefined'&&document.referrer)||'').slice(0,500);
        try{
          var st=sessionStorage.getItem('tt1');
          if(st){
            /* Premier contact conservé : un lien interne avec ses propres UTM
               ne doit pas effacer la source qui a fait venir le visiteur. */
            ref=String(st).slice(0,500);
          }else if(Object.keys(t).length){
            ref=('tt1:'+JSON.stringify(t)).slice(0,500);
            sessionStorage.setItem('tt1',ref);
          }
        }catch(e){}
        fetch(SB+'/pageviews',{method:'POST',headers:{'apikey':KEY,'Content-Type':'application/json'},body:JSON.stringify({path:location.pathname,vid:v,referer:ref})});
      }catch(e){}
    },10000);
  }catch(e){}
})();
/* === Neige de Noel (1er dec - 6 janv, respecte prefers-reduced-motion) === */
(function(){
 try{
  var d=new Date(),m=d.getMonth()+1;
  var on=(m===12)||(m===1&&d.getDate()<=6);
  if(!on)return;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var box=document.createElement('div');box.className='snow';box.setAttribute('aria-hidden','true');
  for(var i=0;i<36;i++){
   var f=document.createElement('i');
   var s=2+Math.random()*4;
   f.style.width=s+'px';f.style.height=s+'px';
   f.style.left=(Math.random()*100).toFixed(1)+'%';
   f.style.opacity=(0.25+Math.random()*0.5).toFixed(2);
   f.style.setProperty('--sw',(Math.round(Math.random()*120-60))+'px');
   f.style.animationDuration=(9+Math.random()*14).toFixed(1)+'s';
   f.style.animationDelay=(-(Math.random()*20)).toFixed(1)+'s';
   box.appendChild(f);
  }
  document.body.appendChild(box);
 }catch(e){}
})();

/* Micro-animations v4 (20 dec) : revelation douce au scroll, une seule fois par section */
(function(){
 var els=document.querySelectorAll('section > .wrap');
 if(!els.length)return;
 if(!('IntersectionObserver' in window)){for(var i=0;i<els.length;i++)els[i].classList.add('in');return;}
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.12,rootMargin:'0px 0px -8% 0px'});
 for(var j=0;j<els.length;j++){els[j].classList.add('tt-rev');io.observe(els[j]);}
})();

/* Pack animations v5 (20 dec) : progression, nav, sortie de page, images, labels */
(function(){
 if(document.getElementById('tt-progress'))return;
 var rm=false;try{rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){}
 var bar=document.createElement('div');bar.id='tt-progress';document.body.appendChild(bar);
 var nav=document.querySelector('nav');
 var tick=function(){
  var h=document.documentElement;
  var max=h.scrollHeight-h.clientHeight;
  bar.style.width=(max>0?Math.min(100,Math.round(h.scrollTop/max*100)):0)+'%';
  if(nav)nav.classList.toggle('tt-sunk',h.scrollTop>8);
 };
 window.addEventListener('scroll',tick,{passive:true});tick();

 if(!rm){
  document.addEventListener('click',function(e){
   if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
   var a=e.target.closest&&e.target.closest('a');
   if(!a||a.target==='_blank'||a.hasAttribute('download'))return;
   var href=a.getAttribute('href')||'';
   if(!href||href.charAt(0)==='#'||/^(mailto:|tel:|javascript:)/.test(href))return;
   var u;try{u=new URL(a.href,location.href);}catch(err){return;}
   if(u.origin!==location.origin)return;
   e.preventDefault();document.body.classList.add('tt-out');
   setTimeout(function(){location.href=u.href;},170);
  },true);
 }

 var imgok=function(img){if(img.complete&&img.naturalWidth)img.classList.add('tt-imgok');else img.addEventListener('load',function(){img.classList.add('tt-imgok');},{once:true});};
 var imgs=document.querySelectorAll('.pcard .ph img,.pdp .ph img');
 for(var i=0;i<imgs.length;i++)imgok(imgs[i]);
 document.addEventListener('load',function(e){var t=e.target;if(t&&t.tagName==='IMG'&&t.closest&&t.closest('.ph'))imgok(t);},true);

 document.addEventListener('focusin',function(e){
  var el=e.target;if(!el||!el.matches||!el.matches('input,select,textarea'))return;
  var box=el.closest('.tool')||el.parentElement;var lab=box&&box.querySelector?box.querySelector('label'):null;
  if(lab)lab.classList.add('tt-lit');
 });
 document.addEventListener('focusout',function(e){
  var els=document.querySelectorAll('label.tt-lit');
  for(var j=0;j<els.length;j++)els[j].classList.remove('tt-lit');
 });
})();
