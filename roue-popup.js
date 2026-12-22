/* Pop-up roue du jour : s'ouvre à l'arrivée sur l'accueil.
   Fond vert, bouton TOURNER rouge. 1 pop par session, pas de pop si déjà tourné aujourd'hui.
   Partage l'état de la roue (clé localStorage) avec roue.html. */
(function(){
  var KEY='toutic-roue-v1', POP='toutic-roue-pop';
  var SEGS=['+5','Rien','+10','+20','+5','+50','Rien','+10','+20','+5'];
  function parisDate(ts){return new Intl.DateTimeFormat('fr-CA',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(ts));}
  function load(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return {}}}
  function save(s){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
  function state(){var s=load();if(!s.pend)s.pend=[];return s;}
  var pop=true;
  try{
    if(sessionStorage.getItem(POP))pop=false;
    else{
      var s0=load();
      if(s0.today&&s0.today.d===parisDate(Date.now()))pop=false; // déjà tourné aujourd'hui
      else sessionStorage.setItem(POP,'1');
    }
  }catch(e){pop=false;}

  function openNow(){
  var st=document.createElement('style');
  st.textContent=[
    '.rpop-ov{position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;',
    'background:rgba(5,30,16,.88);backdrop-filter:blur(4px);padding:16px}',
    '.rpop{position:relative;width:min(400px,94vw);max-height:92vh;overflow-x:hidden;overflow-y:auto;border-radius:18px;padding:22px 20px 18px;',
    'background:radial-gradient(circle at 30% 15%,#1db954,#128a3e 55%,#0c6a2f);color:#fff;text-align:center;',
    'box-shadow:0 24px 70px rgba(0,0,0,.55);border:1px solid #2fbf71;animation:rpop-pop .5s cubic-bezier(.2,1.5,.3,1)}',
    '@keyframes rpop-pop{0%{opacity:0;transform:translateY(30px) scale(.8)}100%{opacity:1;transform:none}}',
    '.rpop-x{position:absolute;top:8px;right:10px;z-index:9;background:rgba(255,255,255,.15);border:0;color:#fff;',
    'font-size:20px;line-height:1;width:32px;height:32px;border-radius:50%;cursor:pointer}',
    '.rpop-kick{font-size:11px;letter-spacing:2px;text-transform:uppercase;opacity:.85;margin:0 0 4px}',
    '.rpop-t{font-family:Anton,Impact,sans-serif;font-size:24px;letter-spacing:1px;margin:0 0 10px;color:#fff}',
    '.rpop-zone{position:relative;width:min(242px,64vw);margin:8px auto 0;perspective:640px;animation:rpop-bob 2.8s ease-in-out 1.3s infinite}',
    '.rpop-spinning .rpop-zone{animation:none}',
    '@keyframes rpop-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}',
    '.rpop-pointer{position:absolute;top:18px;left:50%;transform:translateX(-50%);z-index:6;width:0;height:0;',
    'border-left:9px solid transparent;border-right:9px solid transparent;border-top:20px solid #ffd23f;',
    'filter:drop-shadow(0 2px 3px rgba(0,0,0,.65));transform-origin:50% 0}',
    '.rpop-spinning .rpop-pointer{animation:rpop-flick .22s linear infinite alternate}',
    '@keyframes rpop-flick{from{transform:translateX(-50%) rotate(0)}to{transform:translateX(-50%) rotate(10deg)}}',
    '.rpop-tilt{position:relative;transform-style:preserve-3d;animation:rpop-slam .95s cubic-bezier(.16,1.25,.2,1) both .25s}',
    '@keyframes rpop-slam{0%{opacity:0;transform:rotateX(48deg) translateY(-90px) scale(.25) rotate(-620deg)}55%{opacity:1}',
    '78%{transform:rotateX(48deg) rotate(16deg) scale(1.05)}100%{transform:rotateX(48deg) rotate(0deg) scale(1)}}',
    '.rpop-wheel{width:100%;aspect-ratio:1;border-radius:50%;position:relative;border:5px solid #0d0f13;',
    'transform-style:preserve-3d;',
    'background:conic-gradient(#191c22 0 36deg,#1f2229 36deg 72deg,#191c22 72deg 108deg,#1f2229 108deg 144deg,#191c22 144deg 180deg,#d9a537 180deg 216deg,#1f2229 216deg 252deg,#191c22 252deg 288deg,#1f2229 288deg 324deg,#191c22 324deg 360deg);',
    'transition:transform 3.6s cubic-bezier(.15,.85,.15,1);',
    'box-shadow:0 0 0 2px #2c313a,0 0 36px rgba(255,210,63,.28),0 20px 46px rgba(0,0,0,.5)}',
    '.rpop-wheel::before{content:"";position:absolute;inset:-5px;border-radius:50%;transform:translateZ(-14px);',
    'background:#0b0d11;box-shadow:0 0 0 1px #171a20}',
    '.rpop-wheel::after{content:"";position:absolute;inset:13%;border-radius:50%;transform:translateZ(2px);',
    'border:2px solid rgba(255,255,255,.08);pointer-events:none}',
    '.rpop-wheel .seg{position:absolute;inset:0;transform:rotate(var(--r))}',
    '.rpop-wheel .seg span{position:absolute;top:6%;left:50%;transform:translateX(-50%);font-weight:800;font-size:13px;',
    'color:#aab0b9;text-shadow:0 1px 2px rgba(0,0,0,.75)}',
    '.rpop-wheel .seg.gold span{color:#33240a}',
    '.rpop-peg{position:absolute;inset:0;transform:rotate(var(--r))}',
    '.rpop-peg i{position:absolute;top:4.5%;left:50%;width:7px;height:7px;margin-left:-3.5px;border-radius:50%;',
    'background:#eef2f6;box-shadow:0 0 5px rgba(255,255,255,.45);transform:translateZ(4px)}',
    '.rpop-hub{position:absolute;top:50%;left:50%;width:26%;aspect-ratio:1;margin:-13% 0 0 -13%;border-radius:50%;',
    'background:radial-gradient(circle at 32% 30%,#20242c,#101318 70%);border:2px solid #2c313a;',
    'display:flex;align-items:center;justify-content:center;font-family:Anton,Impact,sans-serif;font-size:19px;',
    'color:#ffd23f;letter-spacing:1px;transform:translateZ(9px);',
    'box-shadow:0 0 0 3px rgba(255,255,255,.06),0 8px 16px rgba(0,0,0,.5)}',
    '.rpop-btn{display:block;width:100%;margin:16px auto 0;background:#e02339;color:#fff;border:0;border-radius:12px;',
    'font-family:Anton,Impact,sans-serif;font-size:20px;letter-spacing:2px;padding:13px 0;cursor:pointer;',
    'box-shadow:0 6px 18px rgba(0,0,0,.35);transition:transform .12s ease,background .12s ease}',
    '.rpop-btn:hover{background:#c1121f;transform:translateY(-1px)}',
    '.rpop-btn:disabled{opacity:.7;cursor:default;transform:none}',
    '.rpop-res{min-height:24px;font-weight:700;margin:12px 0 0}',
    '.rpop-res.pop{animation:rpop-respop .45s cubic-bezier(.2,1.6,.3,1)}',
    '@keyframes rpop-respop{0%{transform:scale(.55);opacity:.2}100%{transform:scale(1);opacity:1}}',
    '.rpop-res .big{font-family:Anton,Impact,sans-serif;font-size:24px;color:#ffd23f}',
    '.rpop-sub{font-size:12px;opacity:.85;margin:8px 0 0}',
    '.rpop-conf{position:absolute;left:50%;top:44%;width:8px;height:12px;border-radius:2px;pointer-events:none;z-index:7;',
    'background:var(--c);animation:rpop-conf .95s ease-out forwards var(--dl);opacity:0}',
    '@keyframes rpop-conf{0%{opacity:1;transform:translate(-50%,-50%) rotate(0deg)}',
    '100%{opacity:0;transform:translate(-50%,-50%) rotate(var(--rz)) translate(var(--dx),var(--dy))}}',
    '@media (prefers-reduced-motion:reduce){.rpop,.rpop-tilt,.rpop-zone,.rpop-pointer,.rpop-conf,.rpop-res.pop{animation:none !important}}',
    '@media (prefers-reduced-motion:reduce){.rpop-pointer{top:-10px}}'
  ].join('');
  document.head.appendChild(st);

  var ov=document.createElement('div');
  ov.className='rpop-ov';
  ov.innerHTML=
   '<div class="rpop" role="dialog" aria-modal="true" aria-label="Roue du jour">'+
    '<button class="rpop-x" aria-label="Fermer">×</button>'+
    '<p class="rpop-kick">La roue du jour 🎡</p>'+
    '<h3 class="rpop-t">1 tour gratuit chaque jour</h3>'+
    '<div class="rpop-zone"><div class="rpop-pointer"></div><div class="rpop-tilt"><div class="rpop-wheel" id="rpopWheel"></div></div></div>'+
    '<button class="rpop-btn" id="rpopSpin">TOURNER</button>'+
    '<p class="rpop-res" id="rpopRes">Fais tourner la roue !</p>'+
    '<p class="rpop-sub">Les coins s\'ajoutent à ton compte membre. TOUTIC+ les compte double.</p>'+
   '</div>';
  document.body.appendChild(ov);

  var wheel=document.getElementById('rpopWheel');
  wheel.innerHTML=SEGS.map(function(t,i){
    return '<div class="seg'+(t==='+50'?' gold':'')+'" style="--r:'+(i*36+18)+'deg"><span>'+t+'</span></div>';
  }).join('')+
  SEGS.map(function(t,i){return '<div class="rpop-peg" style="--r:'+(i*36)+'deg"><i></i></div>';}).join('')+
  '<div class="rpop-hub">T</div>';

  function close(){if(ov.parentNode)ov.parentNode.removeChild(ov);}
  ov.querySelector('.rpop-x').addEventListener('click',close);
  ov.addEventListener('click',function(e){if(e.target===ov)close();});

  var zone=ov.querySelector('.rpop-zone');
  var s=state(),member=false,rot=0,spinning=false;
  try{var sb=sbClient();if(sb){sb.auth.getUser().then(function(r){member=!!(r&&r.data&&r.data.user);
    if(member&&s.pend&&s.pend.length){ // crédite les gains en attente si le visiteur est membre
      var ok=0,done=0;
      s.pend.slice().forEach(function(p){
        sb.rpc('award_wheel_coins',{p_ref:'roue-'+p.d,p_amount:p.v}).then(function(res){
          done++;if(!res.error){ok+=p.v;s.pend=s.pend.filter(function(x){return x!==p});}
          if(done===s.pend.length+ok&&ok>0){save(s);}
        });
      });
    }}).catch(function(){});}}catch(e){}

  function pick(){
    var first=!(s.last),pool;
    if(first)pool=[{v:5,w:5},{v:10,w:4},{v:20,w:3},{v:50,w:2}];
    else pool=[{v:0,w:5},{v:5,w:5},{v:10,w:3},{v:20,w:2},{v:50,w:1}];
    var tot=pool.reduce(function(a,p){return a+p.w},0),r=Math.random()*tot;
    for(var i=0;i<pool.length;i++){r-=pool[i].w;if(r<=0)return pool[i].v;}
    return pool[0].v;
  }

  function confetti(){
    var cols=['#ffd23f','#e02339','#ffffff','#2fbf71'];
    for(var i=0;i<18;i++){
      var p=document.createElement('i');p.className='rpop-conf';
      p.style.setProperty('--dx',((Math.random()*2-1)*140)+'px');
      p.style.setProperty('--dy',(120+Math.random()*90)+'px');
      p.style.setProperty('--rz',(Math.random()*540-270)+'deg');
      p.style.setProperty('--dl',(Math.random()*.15)+'s');
      p.style.setProperty('--c',cols[i%cols.length]);
      zone.appendChild(p);
      setTimeout(function(el){return function(){if(el.parentNode)el.parentNode.removeChild(el);};}(p),1300);
    }
  }
  var btn=document.getElementById('rpopSpin'),res=document.getElementById('rpopRes');
  btn.addEventListener('click',function(){
    if(spinning||btn.disabled)return;
    spinning=true;btn.disabled=true;zone.classList.add('rpop-spinning');
    var v=pick();
    var idxs=SEGS.map(function(t,i){return{t:t,i:i}}).filter(function(x){return (x.t==='Rien'?'0':x.t.replace('+',''))==String(v)});
    var idx=idxs[Math.floor(Math.random()*idxs.length)].i;
    var target=((360-(idx*36+18))%360+360)%360;
    rot+=360*5+((target-(rot%360))%360+360)%360;
    wheel.style.transform='rotate('+rot+'deg)';
    res.textContent='La roue tourne…';
    setTimeout(function(){
      var t=parisDate(Date.now()),y=parisDate(Date.now()-864e5);
      s.streak=(s.last===y)?(s.streak||0)+1:1;
      s.last=t;
      var shown=String(v);
      function finish(){
        s.today={d:t,v:v};save(s);spinning=false;zone.classList.remove('rpop-spinning');
        res.classList.remove('pop');void res.offsetWidth;if(v>0){res.classList.add('pop');confetti();}
        res.innerHTML=s.streak%7===0?'Série de 7 ! <span class="big">+100 coins bonus</span>':'Gagné : <span class="big">'+shown+'</span>';
        btn.textContent='FERMER';btn.disabled=false;
        btn.onclick=function(){close();};
        if(window.toast)toast(v>0?('+'+v+' coins de la roue !'):'La roue : rien cette fois');
      }
      if(v>0){
        if(member){
          try{var sb=sbClient();
            sb.rpc('award_wheel_coins',{p_ref:'roue-'+t,p_amount:v}).then(function(r){
              if(!r.error){shown='+'+r.data+' coins';if(r.data!==v)shown+=' (TOUTIC+)';}
              else{s.pend.push({d:t,v:v});save(s);shown='+'+v+' coins en attente';}
              if(s.streak%7===0){sb.rpc('award_wheel_coins',{p_ref:'roue-bonus-'+t,p_amount:100}).catch(function(){});}
              finish();
            }).catch(function(){s.pend.push({d:t,v:v});save(s);shown='+'+v+' coins en attente';finish();});
          }catch(e){s.pend.push({d:t,v:v});save(s);shown='+'+v+' coins en attente';finish();}
        }else{s.pend.push({d:t,v:v});save(s);shown='+'+v+' coins en attente';finish();}
      }else{
        if(s.streak>0&&s.streak%7===0&&member){try{sbClient().rpc('award_wheel_coins',{p_ref:'roue-bonus-'+t,p_amount:100}).catch(function(){});}catch(e){}}
        finish();
      }
    },3700);
  });
  }
  // L'intro joue à CHAQUE arrivée (spec Carl 22h19 : 1re visite longue, retours courtes),
  // même quand la roue ne s'ouvre pas (déjà pop cette session ou déjà tourné aujourd'hui).
  if(window.__intro3dGate){window.__intro3dGate(pop?openNow:null);}
  else if(pop){openNow();}
})();
