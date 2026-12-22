/* Intro TOUTIC : spec Carl (22 dec, 22h19) — premiere visite = cinematique longue (~32 s, 6 chapitres),
   retours = version courte (~7 s). Detection par flag local persistant + une fois par session.
   ?intro=long / ?intro=short pour tester (sans consommer la premiere visite),
   ?nointro=1 coupe, prefers-reduced-motion coupe. Clic ou touche = passer. */
(function(){
  var SFLAG='toutic-intro-v1', LFLAG='toutic-intro-long-seen-v1';
  var CH=[
    {e:'Bienvenue dans l\u2019univers TOUTIC',
     h:'TOUT<br><em>COMMENCE</em><br>PAR UNE ID\u00c9E.',
     p:'Et si les bonnes trouvailles, les outils utiles et les gens qui ont des id\u00e9es pouvaient tenir dans un seul endroit ?',
     k:'C\u2019est l\u2019id\u00e9e de TOUTIC.'},
    {e:'01 \u00b7 Au d\u00e9part, la boutique',
     h:'DES OBJETS<br><em>QUI SORTENT</em><br>DU LOT.',
     p:'Au d\u00e9part, TOUTIC r\u00e9unit des produits viraux et des trouvailles tech, d\u00e9co, gaming, mode et digital, pour faire d\u00e9couvrir des objets qui sortent de l\u2019ordinaire.',
     k:'Une boutique, pas une vitrine de plus.'},
    {e:'02 \u00b7 Puis, le Labo',
     h:'DES OUTILS.<br><em>Z\u00c9RO PRISE</em><br>DE T\u00caTE.',
     p:'Ensuite, TOUTIC ajoute le Labo : des outils gratuits et pratiques pour cr\u00e9er, calculer, s\u2019organiser et exp\u00e9rimenter, sans multiplier les onglets.',
     k:'Des services qui servent vraiment.'},
    {e:'03 \u00b7 Puis, le Club',
     h:'UNE ID\u00c9E.<br><em>UNE</em><br>COMMUNAUT\u00c9.',
     p:'Puis vient le Club : proposer un produit, partager une id\u00e9e, voter pour les projets et donner aux visiteurs une place dans l\u2019aventure TOUTIC.',
     k:'TOUTIC avance avec les gens qui le font vivre.'},
    {e:'04 \u00b7 Aujourd\u2019hui, les drops',
     h:'TOUJOURS<br><em>DU NOUVEAU.</em>',
     p:'Aujourd\u2019hui, TOUTIC continue d\u2019\u00e9voluer avec des drops, des nouveaut\u00e9s et des surprises, port\u00e9 par une s\u00e9lection qui bouge et une communaut\u00e9 qui participe.',
     k:'Le prochain truc pourrait \u00eatre ici.'},
    {e:'TOUTIC \u00b7 Tout est l\u00e0',
     h:'UNE ADRESSE.<br><em>TOUT</em><br>UN UNIVERS.',
     p:'La boutique, le Labo, le Club et les drops : tout vit ici, au m\u00eame endroit. Tu chopes un objet qui claque, tu testes un outil gratuit du Labo, tu proposes ton id\u00e9e au Club, tu guettes le prochain drop. Une seule adresse, z\u00e9ro dispersion. D\u00e9couvre TOUTIC et trouve ton prochain truc.',
     k:'Bienvenue chez TOUTIC.'}
  ];
  var HOLD=4200, CROSS=500, ENTER_HOLD=3500, SHORT_MS=7200;
  var ov=null, timers=[], idx=0, longPlaying=false, isTest=false;

  function t(fn,ms){timers.push(setTimeout(fn,ms));}
  function clearT(){timers.forEach(clearTimeout);timers=[];}
  function lock(on){document.documentElement.classList.toggle('intro-lock',on);
    document.body&&document.body.classList.toggle('intro-lock',on);}
  function setFlag(k){try{localStorage.setItem(k,'1')}catch(e){}}
  function setSession(){try{sessionStorage.setItem(SFLAG,'1')}catch(e){}}

  function build(){ov=document.createElement('div');ov.id='intro3d';ov.setAttribute('aria-hidden','true');return ov;}
  function addSkip(){var s=document.createElement('button');s.className='i3-skip';s.type='button';
    s.textContent='Passer l\u2019intro \u2197';s.addEventListener('click',function(e){e.stopPropagation();end();});ov.appendChild(s);}
  function armEnd(){
    ov.addEventListener('click',function(){end();});
    var kd=function(e){if(e.key==='Escape'||e.key==='Enter'||e.key===' '){window.removeEventListener('keydown',kd);end();}};
    window.addEventListener('keydown',kd);
  }
  function finish(){
    var o=ov;ov=null;clearT();
    if(o){o.classList.add('i3-out');setTimeout(function(){o&&o.parentNode&&o.parentNode.removeChild(o);},430);}
    lock(false);
    if(longPlaying&&!isTest)setFlag(LFLAG);
    if(!isTest)setSession();
    longPlaying=false;
    if(window.__intro3dNext){var f=window.__intro3dNext;window.__intro3dNext=null;f();}
  }
  function end(){if(!ov)return;finish();}

  /* ---- version longue ---- */
  function playLong(test){
    isTest=!!test;longPlaying=true;
    build();ov.classList.add('i3-long');
    var tb=document.createElement('div');tb.className='i3-topbar';
    var b=document.createElement('div');b.className='i3-brand';b.innerHTML='TOUTIC<i>.</i>';
    tb.appendChild(b);ov.appendChild(tb);addSkip();
    var sc=document.createElement('div');sc.className='i3-scene';sc.setAttribute('aria-hidden','true');
    sc.innerHTML='<div class="i3-grid"></div><div class="i3-orbitwrap"><div class="i3-orbit a"></div>'+
      '<div class="i3-orbit b"></div><div class="i3-orbit c"></div></div>'+
      '<div class="i3-cubewrap"><div class="i3-cube"><i></i><i></i><i></i><i></i><i></i><i></i></div></div>'+
      '<div class="i3-core"><div class="i3-core-logo">T<i>.</i></div></div>';
    ov.appendChild(sc);
    var copy=document.createElement('div');copy.className='i3-copy';
    var chs=document.createElement('div');chs.className='i3-chapters';
    CH.forEach(function(c,i){
      var s=document.createElement('section');s.className='i3-chapter'+(i===0?' active':'');
      s.innerHTML='<div class="i3-eyebrow"></div><h1></h1><p></p><span class="i3-kicker"></span>';
      s.children[0].textContent=c.e;s.children[1].innerHTML=c.h;
      s.children[2].textContent=c.p;s.children[3].textContent=c.k;
      chs.appendChild(s);
    });
    copy.appendChild(chs);ov.appendChild(copy);
    var bt=document.createElement('div');bt.className='i3-bottom';
    bt.innerHTML='<div class="i3-progress"><span class="i3-bar" id="i3Bar"></span></div>'+
      '<div class="i3-meta"><span id="i3Counter">01 / 06</span><span>Premi\u00e8re visite</span></div>';
    ov.appendChild(bt);
    var enter=document.createElement('button');enter.className='i3-enter';enter.type='button';
    enter.textContent='Entrer dans TOUTIC \u2192';enter.style.display='none';
    enter.addEventListener('click',function(e){e.stopPropagation();end();});
    ov.appendChild(enter);
    document.body.appendChild(ov);lock(true);armEnd();
    var bar=ov.querySelector('#i3Bar'),ctr=ov.querySelector('#i3Counter'),list=chs.children;
    function go(i){
      idx=i;
      for(var j=0;j<list.length;j++)list[j].classList.toggle('active',j===i);
      ctr.textContent=('0'+(i+1)).slice(-2)+' / 06';
      bar.style.width=(((i+1)/CH.length)*100)+'%';
      if(i<CH.length-1){t(function(){go(i+1);},HOLD+CROSS);}
      else{t(function(){enter.style.display='';void enter.offsetWidth;enter.classList.add('show');},HOLD);
           t(end,HOLD+ENTER_HOLD);}
    }
    go(0);
  }

  /* ---- version courte ---- */
  function playShort(test){
    isTest=!!test;
    build();
    var st=document.createElement('div');st.className='i3-stage';
    var lg=document.createElement('div');lg.className='i3-logo';
    'TOUTIC'.split('').forEach(function(ch){var s=document.createElement('span');s.textContent=ch;lg.appendChild(s);});
    st.appendChild(lg);
    var fl=document.createElement('i');fl.className='i3-flash';
    var tg=document.createElement('p');tg.className='i3-tag';tg.textContent='Tout est l\u00e0.';
    ov.appendChild(fl);ov.appendChild(st);ov.appendChild(tg);addSkip();
    document.body.appendChild(ov);lock(true);armEnd();
    t(end,SHORT_MS);
  }

  window.__intro3dGate=function(openNow){
    var q=location.search;
    var off=/[?&]nointro=1/.test(q);
    var m=/[?&]intro=(long|short)/.exec(q);
    var rm=false;try{rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
    if(off||rm){openNow();return;}
    var first=false;try{first=!localStorage.getItem(LFLAG)}catch(e){first=true}
    window.__intro3dNext=openNow;
    if(m&&m[1]==='long'){playLong(true);return;}
    if(m&&m[1]==='short'){playShort(true);return;}
    if(first)playLong(false);else playShort(false);
  };
})();