// Bottone "incentivo": mostra in primo piano la foto indicata in data-foto.
// Si chiude con la ✕, toccando fuori dalla foto o con Esc.
(function () {
  const bottone = document.querySelector('.incentivo');
  if (!bottone) return;

  const finestra = document.createElement('dialog');
  finestra.className = 'foto-modale';
  finestra.setAttribute('aria-label', 'Il tuo incentivo');
  finestra.innerHTML =
    '<button class="chiudi" type="button" aria-label="Chiudi">&times;</button>' +
    '<img alt="Il nostro cane che ci aspetta a casa">';
  document.body.appendChild(finestra);

  const foto = finestra.querySelector('img');

  bottone.addEventListener('click', function () {
    foto.src = bottone.dataset.foto;
    if (finestra.showModal) finestra.showModal();
    else window.open(bottone.dataset.foto);   // browser molto vecchi
  });

  finestra.querySelector('.chiudi').addEventListener('click', function () { finestra.close(); });
  finestra.addEventListener('click', function (e) { if (e.target !== foto) finestra.close(); });
})();
