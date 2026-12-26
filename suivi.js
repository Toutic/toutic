/* Suivi des pages de campagne TOUTIC. Aucun champ personnel. */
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
