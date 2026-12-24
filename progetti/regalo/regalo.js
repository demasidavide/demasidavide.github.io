// Home: i bottoni "Regalo 1/2" aprono una modale con un pacco.
// Tenendo premuto il pacco per DURATA ms trema sempre di più, poi si apre,
// partono coriandoli e fuochi d'artificio e si va alla pagina del viaggio.
(function () {
  const DURATA = 3500;          // quanto tenere premuto (ms)
  const ATTESA_FESTA = 2600;    // quanto dura la festa prima del cambio pagina (ms)

  const modale = document.getElementById('modale');
  const pacco = document.getElementById('pacco');
  const svg = pacco.querySelector('svg');
  const istruzioni = document.getElementById('istruzioni');
  const canvas = document.getElementById('coriandoli');
  const ctx = canvas.getContext('2d');
  const piano = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TESTO = istruzioni.textContent;

  let destinazione = null;
  let inizio = 0;          // momento in cui è iniziata la pressione
  let progresso = 0;       // 0 → 1
  let premuto = false;
  let aperto = false;
  let raf = 0;

  // ---- Apertura / chiusura della modale ----
  document.querySelectorAll('.viaggi .bottone').forEach(function (b) {
    b.addEventListener('click', function (e) {
      if (!modale.showModal) return;   // browser molto vecchi: link normale
      e.preventDefault();
      destinazione = b.href;
      azzera();
      modale.showModal();
      pacco.focus({ preventScroll: true });
    });
  });

  modale.querySelector('.chiudi').addEventListener('click', function () { modale.close(); });
  // "Skip": va subito alla pagina del viaggio, senza tenere premuto né aspettare la festa
  document.getElementById('salta').addEventListener('click', function () {
    if (destinazione) location.href = destinazione;
  });
  modale.addEventListener('click', function (e) { if (e.target === modale && !aperto) modale.close(); });
  modale.addEventListener('cancel', function (e) { if (aperto) e.preventDefault(); });
  modale.addEventListener('close', azzera);
  // Tornando indietro dalla pagina del viaggio la pagina può essere ripristinata dalla cache
  window.addEventListener('pageshow', function () { if (modale.open) modale.close(); azzera(); });

  function azzera() {
    premuto = false;
    aperto = false;
    progresso = 0;
    cancelAnimationFrame(raf);
    pacco.classList.remove('premuto', 'aperto');
    svg.style.transform = '';
    modale.style.setProperty('--p', 0);
    istruzioni.textContent = TESTO;
    particelle = [];
  }

  // ---- Pressione prolungata (dito, mouse o tastiera) ----
  function premi() {
    if (premuto || aperto) return;
    premuto = true;
    ultimo = 0;
    pacco.classList.add('premuto');
    inizio = performance.now() - progresso * DURATA;   // riparte da dove era arrivato
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(avanza);
  }

  function rilascia() {
    if (!premuto || aperto) return;
    premuto = false;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(torna);
  }

  pacco.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    pacco.setPointerCapture(e.pointerId);
    premi();
  });
  pacco.addEventListener('pointerup', rilascia);
  pacco.addEventListener('pointercancel', rilascia);
  pacco.addEventListener('lostpointercapture', rilascia);
  pacco.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  pacco.addEventListener('keydown', function (e) {
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); premi(); }
  });
  pacco.addEventListener('keyup', function (e) {
    if (e.key === ' ' || e.key === 'Enter') rilascia();
  });

  // Mentre si tiene premuto: avanza il progresso e fa tremare il pacco
  function avanza(t) {
    progresso = Math.min(1, (t - inizio) / DURATA);
    mostraProgresso(t);
    if (progresso >= 1) return apri();
    raf = requestAnimationFrame(avanza);
  }

  // Rilasciato prima del tempo: il progresso scende velocemente a zero
  let ultimo = 0;
  function torna(t) {
    const dt = ultimo ? t - ultimo : 16;
    ultimo = t;
    progresso = Math.max(0, progresso - dt / 600);
    mostraProgresso(t);
    if (progresso > 0) raf = requestAnimationFrame(torna);
    else { ultimo = 0; pacco.classList.remove('premuto'); svg.style.transform = ''; istruzioni.textContent = TESTO; }
  }

  function mostraProgresso(t) {
    modale.style.setProperty('--p', progresso.toFixed(3));
    // tremolio: più si va avanti, più è forte e veloce
    const forza = piano ? progresso * 2 : 2 + progresso * 10;
    const velocita = 0.02 + progresso * 0.05;
    const angolo = Math.sin(t * velocita) * forza;
    const dx = Math.sin(t * velocita * 1.7) * forza * 0.6;
    const scala = 1 + progresso * 0.12;
    svg.style.transform = 'translateX(' + dx.toFixed(2) + 'px) rotate(' + angolo.toFixed(2) + 'deg) scale(' + scala.toFixed(3) + ')';

    if (progresso > 0.75) istruzioni.textContent = 'Ci siamo quasi...';
    else if (progresso > 0.35) istruzioni.textContent = 'Continua a tenere premuto...';
    else if (premuto) istruzioni.textContent = TESTO;
  }

  // ---- Il pacco si apre: festa e poi cambio pagina ----
  function apri() {
    aperto = true;
    premuto = false;
    svg.style.transform = '';
    pacco.classList.remove('premuto');
    pacco.classList.add('aperto');
    istruzioni.textContent = 'Sorpresa! 🎉';
    if (navigator.vibrate) navigator.vibrate([60, 40, 120]);
    festa();
    setTimeout(function () { if (aperto && destinazione) location.href = destinazione; }, ATTESA_FESTA);
  }

  // ---- Coriandoli + fuochi d'artificio su canvas ----
  const COLORI = ['#f4c95d', '#e85d75', '#a8624a', '#ffffff', '#6fd3a8', '#7fb4ff', '#ff9f43'];
  let particelle = [];
  let w = 0, h = 0;

  function ridimensiona() {
    const dpr = window.devicePixelRatio || 1;
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', ridimensiona);

  function caso(a, b) { return a + Math.random() * (b - a); }
  function colore() { return COLORI[Math.floor(Math.random() * COLORI.length)]; }

  // Coriandoli sparati verso l'alto dal pacco
  function cannone(x, y, quanti) {
    for (let i = 0; i < quanti; i++) {
      const ang = caso(-Math.PI * 0.92, -Math.PI * 0.08);
      const v = caso(7, 17);
      particelle.push({
        tipo: 'coriandolo', x: x, y: y,
        vx: Math.cos(ang) * v, vy: Math.sin(ang) * v,
        g: 0.32, attrito: 0.985,
        rot: caso(0, Math.PI * 2), vrot: caso(-0.3, 0.3),
        lw: caso(6, 11), lh: caso(3, 6),
        colore: colore(), vita: caso(150, 220)
      });
    }
  }

  // Fuoco d'artificio: esplosione circolare di scintille
  function fuoco(x, y) {
    const c = colore();
    const quante = 60;
    for (let i = 0; i < quante; i++) {
      const ang = (i / quante) * Math.PI * 2;
      const v = caso(2.5, 5.5);
      particelle.push({
        tipo: 'scintilla', x: x, y: y,
        vx: Math.cos(ang) * v, vy: Math.sin(ang) * v,
        g: 0.06, attrito: 0.97,
        r: caso(1.8, 3), colore: Math.random() < 0.8 ? c : '#ffffff',
        vita: caso(60, 90)
      });
    }
  }

  function festa() {
    ridimensiona();
    const box = pacco.getBoundingClientRect();
    const cx = box.left + box.width / 2;
    const cy = box.top + box.height * 0.35;
    const quanti = piano ? 60 : 180;
    cannone(cx, cy, quanti);
    if (!piano) {
      [250, 650, 1000, 1400].forEach(function (ritardo, i) {
        setTimeout(function () {
          if (!aperto) return;
          fuoco(caso(w * 0.15, w * 0.85), caso(h * 0.1, h * 0.4));
          if (i === 1) cannone(cx, cy, 60);
        }, ritardo);
      });
    }
    const inizioFesta = performance.now();
    let prima = 0;
    requestAnimationFrame(function disegna(t) {
      const passo = prima ? Math.min(2.5, (t - prima) / 16.7) : 1;   // stessa velocità a 60 e 120 Hz
      prima = t;
      ctx.clearRect(0, 0, w, h);
      particelle = particelle.filter(function (p) { return p.vita > 0 && p.y < h + 40; });
      particelle.forEach(function (p) {
        p.vx *= Math.pow(p.attrito, passo);
        p.vy = p.vy * Math.pow(p.attrito, passo) + p.g * passo;
        p.x += p.vx * passo;
        p.y += p.vy * passo;
        p.vita -= passo;
        ctx.globalAlpha = Math.min(1, p.vita / 40);
        ctx.fillStyle = p.colore;
        if (p.tipo === 'coriandolo') {
          p.rot += p.vrot * passo;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(1, Math.cos(p.rot * 2));   // effetto "giro su se stesso"
          ctx.fillRect(-p.lw / 2, -p.lh / 2, p.lw, p.lh);
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      ctx.globalAlpha = 1;
      if (aperto && (particelle.length || t - inizioFesta < 1600)) requestAnimationFrame(disegna);
    });
  }
})();
