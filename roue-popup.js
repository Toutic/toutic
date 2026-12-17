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
  try{
    if(sessionStorage.getItem(POP))return;
    var s0=load();
    if(s0.today&&s0.today.d===parisDate(Date.now()))return; // déjà tourné aujourd'hui
    sessionStorage.setItem(POP,'1');
  }catch(e){return;}

  var st=document.createElement('style');
  st.textContent=[
    '.rpop-ov{position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;',
    'background:rgba(5,30,16,.88);backdrop-filter:blur(4px);padding:16px}',
    '.rpop{position:relative;width:min(400px,94vw);max-height:92vh;overflow:auto;border-radius:18px;padding:22px 20px 18px;',
    'background:radial-gradient(circle at 30% 15%,#1db954,#128a3e 55%,#0c6a2f);color:#fff;text-align:center;',
    'box-shadow:0 24px 70px rgba(0,0,0,.55);border:1px solid #2fbf71}',
    '.rpop-x{position:absolute;top:8px;right:10px;z-index:2;background:rgba(255,255,255,.15);border:0;color:#fff;',
    'font-size:20px;line-height:1;width:32px;height:32px;border-radius:50%;cursor:pointer}',
    '.rpop-kick{font-size:11px;letter-spacing:2px;text-transform:uppercase;opacity:.85;margin:0 0 4px}',
    '.rpop-t{font-family:Anton,Impact,sans-serif;font-size:24px;letter-spacing:1px;margin:0 0 14px;color:#fff}',
    '.rpop-zone{position:relative;width:min(230px,64vw);margin:0 auto}',
    '.rpop-pointer{position:absolute;top:-12px;left:50%;transform:translateX(-50%);width:0;height:0;',
    'border-left:10px solid transparent;border-right:10px solid transparent;border-top:18px solid #111;z-index:3}',
    '.rpop-wheel{width:100%;aspect-ratio:1;border-radius:50%;position:relative;border:4px solid #111;',
    'background:conic-gradient(#191c22 0 36deg,#1f2229 36deg 72deg,#191c22 72deg 108deg,#1f2229 108deg 144deg,#191c22 144deg 180deg,#2a1a10 180deg 216deg,#1f2229 216deg 252deg,#191c22 252deg 288deg,#1f2229 288deg 324deg,#191c22 324deg 360deg);',
    'transition:transform 3.6s cubic-bezier(.15,.85,.15,1);box-shadow:0 0 0 1px #111,0 14px 40px rgba(0,0,0,.4)}',
    '.rpop-wheel .seg{position:absolute;inset:0;transform:rotate(var(--r))}',
    '.rpop-wheel .seg span{position:absolute;top:7%;left:50%;transform:translateX(-50%);font-weight:800;font-size:12px;color:#9aa0a8}',
    '.rpop-wheel .seg.gold span{color:#ffd23f}',
    '.rpop-btn{display:block;width:100%;margin:16px auto 0;background:#e02339;color:#fff;border:0;border-radius:12px;',
    'font-family:Anton,Impact,sans-serif;font-size:20px;letter-spacing:2px;padding:13px 0;cursor:pointer;',
    'box-shadow:0 6px 18px rgba(0,0,0,.35);transition:transform .12s ease,background .12s ease}',
    '.rpop-btn:hover{background:#c1121f;transform:translateY(-1px)}',
    '.rpop-btn:disabled{opacity:.7;cursor:default;transform:none}',
    '.rpop-res{min-height:24px;font-weight:700;margin:12px 0 0}',
    '.rpop-res .big{font-family:Anton,Impact,sans-serif;font-size:24px;color:#ffd23f}',
    '.rpop-sub{font-size:12px;opacity:.85;margin:8px 0 0}'
  ].join('');
  document.head.appendChild(st);

  var ov=document.createElement('div');
  ov.className='rpop-ov';
  ov.innerHTML=
   '<div class="rpop" role="dialog" aria-modal="true" aria-label="Roue du jour">'+
    '<button class="rpop-x" aria-label="Fermer">×</button>'+
    '<p class="rpop-kick">La roue du jour 🎡</p>'+
    '<h3 class="rpop-t">1 tour gratuit chaque jour</h3>'+
    '<div class="rpop-zone"><div class="rpop-pointer"></div><div class="rpop-wheel" id="rpopWheel"></div></div>'+
    '<button class="rpop-btn" id="rpopSpin">TOURNER</button>'+
    '<p class="rpop-res" id="rpopRes">Fais tourner la roue !</p>'+
    '<p class="rpop-sub">Les coins s\'ajoutent à ton compte membre. TOUTIC+ les compte double.</p>'+
   '</div>';
  document.body.appendChild(ov);

  var wheel=document.getElementById('rpopWheel');
  wheel.innerHTML=SEGS.map(function(t,i){
    return '<div class="seg'+(t==='+50'?' gold':'')+'" style="--r:'+(i*36+18)+'deg"><span>'+t+'</span></div>';
  }).join('');

  function close(){if(ov.parentNode)ov.parentNode.removeChild(ov);}
  ov.querySelector('.rpop-x').addEventListener('click',close);
  ov.addEventListener('click',function(e){if(e.target===ov)close();});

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

  var btn=document.getElementById('rpopSpin'),res=document.getElementById('rpopRes');
  btn.addEventListener('click',function(){
    if(spinning||btn.disabled)return;
    spinning=true;btn.disabled=true;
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
        s.today={d:t,v:v};save(s);spinning=false;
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
})();
