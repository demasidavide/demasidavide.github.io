// Tasto "i": sparisce quando si arriva in fondo (sezione informazioni visibile)
// e ricompare risalendo.
(function () {
  const tasto = document.querySelector('.tasto-info');
  const info = document.getElementById('info');
  if (!tasto || !info || !('IntersectionObserver' in window)) return;

  new IntersectionObserver(function (voci) {
    tasto.classList.toggle('nascosto', voci[0].isIntersecting);
  }, { threshold: 0.15 }).observe(info);
})();
