function creaAmbiente(sezioni) {
  const sfondo = document.querySelector('#world'),
    tela = sfondo.querySelector('canvas');
  const titolo = sfondo.querySelector('#intertitle'),
    contesto = tela.getContext('2d');
  const foto = sezioni.map((sezione) => {
    if (!sezione.dataset.scene) return null;
    const immagine = new Image();
    immagine.alt = '';
    immagine.decoding = 'async';
    sfondo.insertBefore(immagine, tela);
    return immagine;
  });
  const parole = [
    '',
    '',
    'Token',
    'Embedding',
    'Attention',
    'Previsione',
    'Contesto',
    'Addestramento',
    'Verifica',
    'Responsabilità',
    'Futuro'
  ];
  const apertura = document.querySelector('.opening');
  let grigliaVisibile = false;
  let ultimaPosizione = -1;
  function disegnaGriglia(avanzamento, intensita, x) {
    if (!contesto) return;
    if (intensita < 0.01) {
      if (grigliaVisibile) contesto.clearRect(0, 0, innerWidth, innerHeight);
      grigliaVisibile = false;
      return;
    }
    grigliaVisibile = true;
    const larghezza = innerWidth,
      altezza = innerHeight;
    const fattore = Math.min(devicePixelRatio, 1.25, 1500 / larghezza);
    if (
      tela.width !== Math.round(larghezza * fattore) ||
      tela.height !== Math.round(altezza * fattore)
    ) {
      tela.width = Math.round(larghezza * fattore);
      tela.height = Math.round(altezza * fattore);
    }
    const pennello = contesto;
    pennello.setTransform(fattore, 0, 0, fattore, 0, 0);
    pennello.clearRect(0, 0, larghezza, altezza);
    const { sin, cos, PI } = Math;
    const colonne = larghezza < 700 ? 24 : 46,
      righe = 17;
    const fase = avanzamento * PI;
    const galleria = (1 + cos(fase * 1.35)) / 2;
    const raggio = Math.max(larghezza, altezza) * 0.58;
    let precedente = [];
    pennello.lineWidth = 0.72;
    for (let j = righe; j >= 0; j--) {
      const riga = [];
      const z = j / righe;
      const scala = 1 / (0.55 + z * 2.7);
      const v = z + avanzamento;
      pennello.beginPath();
      for (let i = 0; i <= colonne; i++) {
        const u = i / colonne;
        const a = 2 * PI * u + fase * 0.36 + z;
        const r = raggio * scala * (0.86 + 0.11 * sin(5 * a + v * 6));
        const onda = sin(u * 10 + v * 4) + 0.48 * cos(u * 21 - v * 9);
        const px =
          larghezza * (0.5 + 0.09 * x * z) +
          (1 - galleria) * (u - 0.5) * larghezza * (2.1 - z) +
          galleria * r * cos(a);
        const py =
          altezza * 0.5 +
          (1 - galleria) * altezza * (0.45 - z * 0.54 + 0.13 * onda) +
          galleria * r * sin(a) * 0.67;
        riga.push([px, py]);
        if (i) pennello.lineTo(px, py);
        else pennello.moveTo(px, py);
        if (precedente[i]) {
          pennello.lineTo(...precedente[i]);
          pennello.moveTo(px, py);
        }
      }
      pennello.strokeStyle = 'rgba(210,234,255,' + intensita * (0.12 + 0.22 * (1 - z)) + ')';
      pennello.stroke();
      pennello.fillStyle = 'rgba(249,231,201,' + intensita * 0.9 + ')';
      pennello.beginPath();
      for (const [a, b] of riga) pennello.rect(a, b, 1.65, 1.65);
      pennello.fill();
      precedente = riga;
    }
  }
  return function disegna(limiti, attoAttuale, fermo, proiezione, puntatore) {
    const altezzaSchermo = innerHeight;
    let successivo = sezioni.findIndex((s, i) => i >= 2 && limiti[i].top > 0);
    if (successivo < 0) successivo = sezioni.length;
    const posizioneScorrimento = proiezione
      ? attoAttuale
      : successivo -
        1 +
        (successivo < sezioni.length ? Math.max(0, 1 - limiti[successivo].top / altezzaSchermo) : 0);
    const posizione = fermo ? attoAttuale : posizioneScorrimento;
    // Il modello si anima anche quando lo sfondo della copertina resta fermo.
    if (!fermo && posizione === 1 && ultimaPosizione === 1) return;
    ultimaPosizione = fermo ? -1 : posizione;
    const indice = Math.max(2, Math.ceil(posizione));
    const frazioneAtto = posizione - Math.floor(posizione);
    const transizione = fermo ? 0 : Math.pow(Math.sin(Math.PI * frazioneAtto), 3);
    const nascondiSfondo = posizione < 1;
    if (sfondo.hidden !== nascondiSfondo) sfondo.hidden = nascondiSfondo;
    for (let i = 2; i < sezioni.length; i++) {
      const fotoAtto = foto[i],
        sezione = sezioni[i];
      const scarto = i - posizione;
      if (fermo) {
        sezione.style.removeProperty('opacity');
        sezione.style.removeProperty('pointer-events');
        sezione.style.removeProperty('--lift');
      }
      if (!fotoAtto.hasAttribute('src') && (Math.abs(scarto) < 2.1 || attoAttuale === i))
        fotoAtto.src = 'assets/images/viaggio/' + sezione.dataset.scene + '.webp';
      if (Math.abs(scarto) >= 1) {
        if (!fotoAtto.hidden) fotoAtto.hidden = true;
        continue;
      }
      if (fotoAtto.hidden) fotoAtto.hidden = false;
      const distanza = Math.abs(scarto);
      fotoAtto.style.opacity = scarto <= 0 || i === 2 ? 1 : 1 - distanza;
      fotoAtto.style.transform = fermo
        ? 'none'
        : 'translateX(' + scarto * (i % 2 ? 3 : -3) + '%) scale(' + (1 + distanza * 0.115) + ')';
      const visibilita = fermo ? 1 : Math.max(0, Math.min(1, (0.47 - distanza) * 4.4));
      sezione.style.opacity = visibilita;
      sezione.style.pointerEvents = visibilita < 0.2 ? 'none' : '';
      sezione.style.setProperty('--lift', fermo ? '0px' : -scarto * altezzaSchermo * 0.56 + 'px');
    }
    apertura.style.opacity =
      posizione < 2 && !fermo ? Math.max(0, Math.min(1, (1.48 - posizione) * 3)) : 1;
    if (posizione <= 1 || posizione >= sezioni.length) {
      titolo.style.opacity = 0;
      disegnaGriglia(0, 0, 0);
      return;
    }
    if (titolo.dataset.index !== String(indice)) {
      titolo.dataset.index = indice;
      titolo.querySelector('small').textContent = 'ATTO ' + String(indice).padStart(2, '0');
      titolo.querySelector('em').textContent = parole[indice];
    }
    titolo.style.opacity = Math.max(0, (transizione - 0.47) * 1.89);
    titolo.style.transform = 'translateY(' + (0.5 - frazioneAtto) * altezzaSchermo * 0.38 + 'px)';
    disegnaGriglia(posizione, transizione, puntatore);
  };
}
