/* Intro 3D TOUTIC : joue une fois par session sur l'accueil, puis cède la main à la roue.
   ?intro=1 rejoue, ?nointro=1 coupe, prefers-reduced-motion coupe. Clic = passer. */
(function(){
  var FLAG='toutic-intro-v1',ov=null,timers=[];
  function remember(){try{sessionStorage.setItem(FLAG,'1')}catch(e){}}
  function lock(on){document.documentElement.classList.toggle('intro-lock',on);document.body&&document.body.classList.toggle('intro-lock',on);}
  function end(){
    if(!ov)return;var o=ov;ov=null;
    timers.forEach(clearTimeout);timers=[];
    o.classList.add('i3-out');
    setTimeout(function(){
      if(o.parentNode)o.parentNode.removeChild(o);
      lock(false);remember();
      if(window.__intro3dNext){var f=window.__intro3dNext;window.__intro3dNext=null;f();}
    },430);
  }
  function play(){
    ov=document.createElement('div');ov.id='intro3d';ov.setAttribute('aria-hidden','true');
    var stage=document.createElement('div');stage.className='i3-stage';
    var logo=document.createElement('div');logo.className='i3-logo';
    'TOUTIC'.split('').forEach(function(ch){var s=document.createElement('span');s.textContent=ch;logo.appendChild(s);});
    stage.appendChild(logo);
    var flash=document.createElement('i');flash.className='i3-flash';
    var tag=document.createElement('p');tag.className='i3-tag';tag.textContent='Tout est là.';
    var skip=document.createElement('button');skip.className='i3-skip';skip.type='button';skip.textContent='passer ›';
    ov.appendChild(flash);ov.appendChild(stage);ov.appendChild(tag);ov.appendChild(skip);
    document.body.appendChild(ov);lock(true);
    ov.addEventListener('click',end);
    skip.addEventListener('click',function(e){e.stopPropagation();end();});
    var kd=function(e){if(e.key==='Escape'||e.key==='Enter'||e.key===' ')end();};
    window.addEventListener('keydown',kd);
    timers.push(setTimeout(end,2500));
  }
  window.__intro3dGate=function(openNow){
    var played=false;try{played=!!sessionStorage.getItem(FLAG)}catch(e){}
    var forced=/[?&]intro=1/.test(location.search);
    var off=/[?&]nointro=1/.test(location.search);
    var rm=false;try{rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
    if((played&&!forced)||off||rm){remember();openNow();return;}
    window.__intro3dNext=openNow;play();
  };
})();
