/* Intro TOUTIC : premiere visite = cinematique longue (~31 s), retours = courte (~8 s).
   Portage de la maquette v3 sur le site (identite noir/orange). API : window.__intro3dGate(openNow).
   ?nointro=1 coupe, prefers-reduced-motion coupe, clic/touche = passer. */
(function(){
  var FLAG = 'toutic-intro-site-v2-seen';
var PRODUCTS = [
  {name:'Appareil photo instantané JADENS',price:'43,99 €',img:'img/appareil-photo-instantane-jadens.jpg'},
  {name:'Lampe de lecture portée cou',price:'25,99 €',img:'img/lampe-lecture-cou.jpg'},
  {name:'Horloge murale disque vinyle',price:'50,99 €',img:'img/horloge-disque-vinyle.png'}
];
  var OVERLAY_HTML = "<div class=\"toutic-intro intro-booting\" id=\"touticIntro\" role=\"dialog\" aria-modal=\"true\" aria-label=\"Bienvenue dans l'univers TOUTIC\">\n  <canvas id=\"introCanvas\" aria-hidden=\"true\"></canvas>\n  <div class=\"intro-noise\" aria-hidden=\"true\"></div>\n  <div class=\"intro-topbar\">\n    <div class=\"intro-brand\">TOUTIC<span>.</span></div>\n    <button class=\"intro-skip\" id=\"introSkip\" type=\"button\">Passer l’intro ↗</button>\n  </div>\n  <div class=\"intro-scene\" aria-hidden=\"true\">\n    <div class=\"intro-grid\"></div>\n    <div class=\"intro-orbit-wrap\"><div class=\"intro-orbit a\"></div><div class=\"intro-orbit b\"></div><div class=\"intro-orbit c\"></div></div>\n    <div class=\"cube-wrap\"><div class=\"intro-cube\"><i></i><i></i><i></i><i></i><i></i><i></i></div></div>\n    <div class=\"intro-core\"><div class=\"intro-core-logo\">T<span>.</span></div></div>\n    <div class=\"intro-cards\" id=\"introCards\"></div>\n  </div>\n  <div class=\"intro-copy\">\n    <div class=\"intro-chapters\" id=\"introChapters\">\n      <section class=\"intro-chapter active\" data-chapter=\"0\"><div class=\"intro-eyebrow\">Bienvenue dans l’univers TOUTIC</div><h1>TOUT<br><em>COMMENCE</em><br>PAR UNE IDÉE.</h1><p>Pourquoi courir partout ? Tout part d’une seule question : et si les trouvailles, les outils et les gens tenaient dans un seul endroit ?</p><span class=\"intro-kicker\">Cette idée, c’est TOUTIC.</span></section>\n      <section class=\"intro-chapter\" data-chapter=\"1\"><div class=\"intro-eyebrow\">01 · Alors, la boutique est née</div><h1>D’ABORD<br><em>LA BOUTIQUE</em><br>EST NÉE.</h1><p>Des objets qui claquent : tech, déco, gaming, mode, digital. Peu de références, mais rien de banal.</p><span class=\"intro-kicker\">Choisis, pas empilés.</span></section>\n      <section class=\"intro-chapter\" data-chapter=\"2\"><div class=\"intro-eyebrow\">02 · Mais une boutique, ça s’arrête là</div><h1>ALORS,<br><em>LE LABO</em><br>EST ARRIVÉ.</h1><p>Parce qu’acheter, ça ne suffit pas. Le Labo ajoute des outils gratuits pour créer, calculer, s’organiser, sans multiplier les onglets.</p><span class=\"intro-kicker\">Gratuit, et pour de vrai.</span></section>\n      <section class=\"intro-chapter\" data-chapter=\"3\"><div class=\"intro-eyebrow\">03 · Et un site, c’est rien sans ses gens</div><h1>POUR ÇA,<br><em>LE CLUB</em>.</h1><p>Tu proposes une idée, la communauté vote, et les meilleures arrivent en drop. TOUTIC avance avec ceux qui le font vivre.</p><span class=\"intro-kicker\">Ton idée peut devenir le prochain produit.</span></section>\n      <section class=\"intro-chapter\" data-chapter=\"4\"><div class=\"intro-eyebrow\">04 · Et ça ne s’arrête jamais</div><h1>TOUJOURS<br><em>DU NOUVEAU</em>.</h1><p>Des drops, des nouveautés chaque jour, des surprises. L’idée que tu as proposée au Club peut être le prochain drop.</p><span class=\"intro-kicker\">Le prochain drop est peut-être le tien.</span></section>\n      <section class=\"intro-chapter\" data-chapter=\"5\"><div class=\"intro-eyebrow\">TOUTIC · Tout est là</div><h1>UNE SEULE<br><em>ADRESSE</em><br>TOUT EST LÀ.</h1><p>La boutique, le Labo, le Club, les drops : tout vit ici, au même endroit. Entre, chope ton prochain truc, propose ton idée.</p><span class=\"intro-kicker\">Bienvenue chez TOUTIC.</span></section>\n    </div>\n  </div>\n  <div class=\"intro-short-copy\" aria-hidden=\"true\"><strong>TOUTIC<span>.</span></strong><span>Tout est là.</span></div>\n  <button class=\"intro-enter\" id=\"introEnter\" type=\"button\">Entrer dans TOUTIC <span>→</span></button>\n  <div class=\"intro-bottom\"><div class=\"intro-progress\"><span id=\"introProgressBar\"></span></div><div class=\"intro-meta\"><span id=\"introCounter\">01 / 06</span><span id=\"introMode\">Première visite</span></div></div>\n</div>";
  var REPLAY_HTML = "<button class=\"replay-intro\" id=\"replayIntro\" type=\"button\" hidden>Revoir l’intro</button>";
  var started = false;
  function ensure(){
    if (document.getElementById('touticIntro')) return;
    document.body.insertAdjacentHTML('afterbegin', OVERLAY_HTML);
    document.body.insertAdjacentHTML('beforeend', REPLAY_HTML);
  }
  window.__intro3dGate = function(openNow){
    var off = /[?&]nointro=1/.test(location.search);
    var rm = false;
    try { rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch(e){}
    if (off) { if (openNow) openNow(); return; }
    window.__intro3dNext = openNow || null;
    if (started) return;
    started = true;
    ensure();
    init();
  };
  function init(){
    const overlay = document.getElementById('touticIntro');
  const canvas = document.getElementById('introCanvas');
  const ctx = canvas.getContext('2d');
  const chapters = [...document.querySelectorAll('.intro-chapter')];
  const skip = document.getElementById('introSkip');
  const enter = document.getElementById('introEnter');
  const replay = document.getElementById('replayIntro');
  const progress = document.getElementById('introProgressBar');
  const counter = document.getElementById('introCounter');
  const modeLabel = document.getElementById('introMode');
  const storageKey = FLAG;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let mode = 'first';
  try { mode = localStorage.getItem(storageKey) ? 'return' : 'first'; } catch (e) {}
  let current = -1, timer = null, hideTimer = null, raf = null, shortAnimation = null, finishing = false, start = performance.now(), width = 0, height = 0, dpr = 1, runId = 0;
  const sceneEl = document.querySelector('.intro-scene');
  if (sceneEl && !sceneEl.querySelector('.intro-props')) {
    sceneEl.insertAdjacentHTML('beforeend', '<div class="intro-props intro-props-chips"><span class="p-chip">Convertisseur</span><span class="p-chip">Minuteur focus</span><span class="p-chip">Mot de passe</span><span class="p-chip">To-do</span><span class="p-chip">Moyenne</span></div><div class="intro-props intro-props-club"><span class="p-avatar">H</span><span class="p-avatar">M</span><span class="p-avatar">L</span><span class="p-idea">ton idee ici</span></div><div class="intro-props intro-props-drop"><span class="p-drop"><i></i>DROP DANS 1 H</span><span class="p-new">NOUVEAU</span></div><div class="intro-props intro-props-finale"><strong>TOUTIC<span>.</span></strong></div>');
  }

  let pointerX = 0, pointerY = 0, particles = [], stars = [];
  const durations = [4300, 5200, 5200, 5200, 5200, 6500];
  const total = durations.reduce((a, b) => a + b, 0);

  function saveSeen() { try { localStorage.setItem(storageKey, '1'); } catch (e) {} }
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    particles = Array.from({length: width < 700 ? 75 : 145}, () => ({x:(Math.random()-.5)*5.8,y:(Math.random()-.5)*3.8,z:(Math.random()-.5)*4.5,r:Math.random()*1.8+.35,c:Math.random()}));
    stars = Array.from({length: 42}, () => ({x:Math.random()*width,y:Math.random()*height,r:Math.random()*1.3+.2,p:Math.random()*6.28}));
  }
  function project(p, t) {
    const ax = t * .00016 + pointerY * .22, ay = t * .00022 + pointerX * .3;
    let x = p.x * Math.cos(ay) - p.z * Math.sin(ay);
    let z = p.x * Math.sin(ay) + p.z * Math.cos(ay);
    let y = p.y * Math.cos(ax) - z * Math.sin(ax);
    z = p.y * Math.sin(ax) + z * Math.cos(ax);
    const depth = 5.2 + z;
    const scale = Math.min(width, height) * .64;
    return {x: width * (width < 760 ? .5 : .69) + x * scale / depth, y: height * .47 + y * scale / depth, z: depth, r:p.r, c:p.c};
  }
  function draw(now) {
    if (finishing) return;
    const t = now - start;
    ctx.clearRect(0, 0, width, height);
    const glow = ctx.createRadialGradient(width * .7, height * .43, 0, width * .7, height * .43, Math.max(width, height) * .65);
    glow.addColorStop(0, 'rgba(124,92,255,.13)'); glow.addColorStop(.45, 'rgba(44,31,91,.07)'); glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, width, height);
    stars.forEach(s => { const a = .18 + .18 * Math.sin(t * .001 + s.p); ctx.beginPath(); ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill(); });
    const projected = particles.map(p => project(p, t));
    projected.forEach((p, i) => {
      const alpha = Math.max(.08, Math.min(.8, 1.25 - p.z * .16));
      ctx.beginPath(); ctx.fillStyle = p.c > .82 ? `rgba(217,255,99,${alpha})` : p.c > .48 ? `rgba(165,140,255,${alpha})` : `rgba(255,255,255,${alpha * .65})`;
      ctx.arc(p.x, p.y, Math.max(.25, p.r * (5.2 / p.z)), 0, Math.PI * 2); ctx.fill();
      if (i % 13 === 0 && projected[i + 1]) { const q = projected[i + 1]; ctx.beginPath(); ctx.strokeStyle = `rgba(165,140,255,${alpha * .18})`; ctx.lineWidth = .6; ctx.moveTo(p.x,p.y); ctx.lineTo(q.x,q.y); ctx.stroke(); }
    });
    // A projected 3D wireframe ring gives the scene depth even without a library.
    for (let ring = 0; ring < 3; ring++) {
      ctx.beginPath();
      for (let i = 0; i <= 100; i++) {
        const a = i / 100 * Math.PI * 2;
        const p = {x:Math.cos(a) * (1.55 + ring * .22), y:Math.sin(a) * .32, z:Math.sin(a) * (1.55 + ring * .22)};
        const q = project(p, t + ring * 1700);
        if (i === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y);
      }
      ctx.strokeStyle = ring === 1 ? 'rgba(217,255,99,.18)' : 'rgba(165,140,255,.2)'; ctx.lineWidth = 1; ctx.stroke();
    }
    raf = requestAnimationFrame(draw);
  }
  function setChapter(index) {
    if (index === current) return;
    current = index;
    chapters.forEach((el, i) => el.classList.toggle('active', i === index));
    counter.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(chapters.length).padStart(2, '0');
    progress.style.width = ((index + 1) / chapters.length * 100) + '%';
    overlay.dataset.chapter = String(index);
    overlay.dataset.ch = String(index);
    if (index === chapters.length - 1) { enter.classList.add('show'); saveSeen(); }
  }
  function playChapter(index) {
    if (finishing || mode !== 'first') return;
    if (index >= chapters.length) return;
    setChapter(index);
    clearTimeout(timer);
    timer = setTimeout(() => playChapter(index + 1), durations[index] || 5000);
  }
  function finish() {
    if (finishing) return;
    finishing = true; clearTimeout(timer); clearTimeout(hideTimer);
    const finishedRun = runId;
    if (shortAnimation && shortAnimation.playState === 'running') {
      try { shortAnimation.finish(); } catch (e) {}
    }
    // Keep the completed animation's final frame while the overlay fades.
    saveSeen();
    overlay.classList.add('leaving'); document.body.classList.remove('intro-lock');
    replay.hidden = false;
    hideTimer = setTimeout(() => { if (finishedRun !== runId) return; overlay.hidden = true; if (raf) cancelAnimationFrame(raf); if (window.__intro3dNext) { var f = window.__intro3dNext; window.__intro3dNext = null; f(); } }, 760);
  }
  function buildCards() {
    const box = document.getElementById('introCards');
    let list = [];
    list = PRODUCTS;
    if (!list.length) return;
    box.innerHTML = list.map((p, i) => `<div class="intro-product-card ${['one','two','three'][i]}"><img src="${p.img}" alt=""><span>${p.name}</span><small>${p.price}</small></div>`).join('');
  }
  function begin(forceFirst) {
    runId += 1; clearTimeout(timer); clearTimeout(hideTimer); if (raf) cancelAnimationFrame(raf);
    if (shortAnimation) { shortAnimation.cancel(); shortAnimation = null; }
    finishing = false; current = -1; start = performance.now(); pointerX = 0; pointerY = 0;
    if (forceFirst) mode = 'first';
    overlay.hidden = false; overlay.classList.remove('leaving', 'intro-booting'); overlay.classList.toggle('short', mode !== 'first');
    overlay.dataset.ch = mode === 'first' ? '0' : '';
    document.body.classList.add('intro-lock'); replay.hidden = true; enter.classList.remove('show');
    resize(); if (mode === 'first') buildCards();
    if (mode === 'first') {
      modeLabel.textContent = 'Première visite'; progress.style.width = '0%';
      current = -1;
      playChapter(0); raf = requestAnimationFrame(draw);
    } else {
      modeLabel.textContent = 'Retour'; progress.style.width = '100%';
      // The CSS 3D scene is enough for the short return; skip the canvas work.
      const copy = overlay.querySelector('.intro-short-copy');
      if (copy && typeof copy.animate === 'function') {
        // Start the clock with the animation itself, not with page setup.
        // This keeps the short return visible even on a slow first paint.
        const animationRun = runId;
        shortAnimation = copy.animate([
          {opacity: 0, transform: 'translate(-50%,-46%) scale(.82)'},
          {opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: .1},
          {opacity: 1, transform: 'translate(-50%,-50%) scale(1.015)', offset: .3},
          {opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: .55},
          {opacity: 1, transform: 'translate(-50%,-50%) scale(1.008)', offset: .8},
          {opacity: 0, transform: 'translate(-50%,-57%) scale(1.07)'}
        ], {duration: 2400, easing: 'ease-in-out', fill: 'both'});
        timer = setTimeout(finish, 3000);
        shortAnimation.finished.then(() => {
          if (animationRun === runId && !finishing && mode !== 'first') finish();
        }).catch(() => {});
      } else {
        timer = setTimeout(finish, 1850);
      }
    }
  }
  skip.addEventListener('click', finish); enter.addEventListener('click', finish);
  replay.addEventListener('click', () => begin(true));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !overlay.hidden) finish(); });
  window.addEventListener('resize', resize, {passive:true});
  overlay.addEventListener('pointermove', e => { pointerX = (e.clientX / width - .5) * 2; pointerY = (e.clientY / height - .5) * 2; }, {passive:true});
    const startIntro = () => { overlay.classList.remove('intro-booting'); begin(false); };
    startIntro();
  }
})();
