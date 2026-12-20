// Neve che cade: fiocchi disegnati su un canvas a tutto schermo
(function () {
  const canvas = document.getElementById('neve');
  const ctx = canvas.getContext('2d');
  const fermo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w, h, fiocchi = [];

  function nuovoFiocco(inAlto) {
    return {
      x: Math.random() * w,
      y: inAlto ? -10 : Math.random() * h,
      r: 2 + Math.random() * 3.5,          // raggio
      v: 0.4 + Math.random() * 1.1,        // velocità di caduta
      fase: Math.random() * Math.PI * 2,   // per l'ondeggiamento
      onda: 0.3 + Math.random() * 0.7
    };
  }

  function ridimensiona() {
    const dpr = window.devicePixelRatio || 1;
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const quanti = Math.round(Math.min(120, w * h / 9000));
    fiocchi = Array.from({ length: quanti }, () => nuovoFiocco(false));
  }

  function disegna() {
    ctx.clearRect(0, 0, w, h);
    for (const f of fiocchi) {
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = 'rgba(74, 66, 58, 0.32)'; // bordo leggero: si vede sul fondo chiaro
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  function anima() {
    for (const f of fiocchi) {
      f.fase += 0.015;
      f.y += f.v;
      f.x += Math.sin(f.fase) * f.onda;
      if (f.y > h + 10) Object.assign(f, nuovoFiocco(true));
    }
    disegna();
    requestAnimationFrame(anima);
  }

  window.addEventListener('resize', ridimensiona);
  ridimensiona();
  fermo ? disegna() : anima();
})();
