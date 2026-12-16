const $ = (selettore) => document.querySelector(selettore);
const scene = [...document.querySelectorAll('section[data-act]')];
const corpo = document.body;
const menu = $('dialog[aria-label="Indice"]');
let attoAttuale = 0,
  modalita = 'explore',
  attoIniziale = 0;
const movimentoRidotto = matchMedia('(prefers-reduced-motion: reduce)');
let inPausa = movimentoRidotto.matches;
const immagini = ['lago', 'model-1', ...scene.slice(2).map((s) => s.dataset.scene)];
const voci = [...menu.querySelectorAll('.chapters a')];
const formattaNumero = (i) => String(i).padStart(2, '0');

function mostraAnteprima(i) {
  const anteprima = $('.previewPhoto');
  anteprima.style.backgroundImage = 'url("assets/images/viaggio/' + immagini[i] + '.webp")';
  anteprima.classList.toggle('solid', immagini[i].startsWith('model'));
  $('.preview small').textContent = i
    ? 'Atto ' + formattaNumero(i) + '  /  ' + scene[i].dataset.act
    : 'The Intelligence Journey';
  $('.preview strong').textContent = i ? scene[i].querySelector('h2').textContent : 'Dentro un LLM';
}
voci.forEach((collegamento, i) => {
  collegamento.onmouseenter = collegamento.onfocus = () => mostraAnteprima(i);
});
const barre = scene.map((scena, i) => {
  const collegamento = document.createElement('a');
  collegamento.href = '#' + scena.id;
  collegamento.dataset.title = formattaNumero(i) + ' · ' + scena.dataset.act;
  collegamento.setAttribute('aria-label', scena.dataset.act);
  $('#scale').append(collegamento);
  return collegamento;
});

function segnaAtto(i) {
  scene[attoAttuale].classList.remove('current');
  attoAttuale = i;
  scene[i].classList.add('current');
  corpo.classList.toggle('home', !i && !document.hidden);
  $('#status span').textContent = formattaNumero(i) + ' / 10';
  $('#status b').textContent = scene[i].dataset.act;
  voci.forEach((a, j) =>
    j === i ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current')
  );
  $('#prev').disabled = !i;
  $('#next').disabled = i === scene.length - 1;
  barre.forEach((barra, j) => {
    barra.classList.toggle('past', j <= i);
    if (i === j) barra.setAttribute('aria-current', 'step');
    else barra.removeAttribute('aria-current');
  });
}

function vaiAdAtto(i, aggiornaCronologia = true) {
  if (!scene[i]) return;
  segnaAtto(i);
  if (aggiornaCronologia && location.hash !== '#' + scene[i].id)
    history.pushState(null, '', '#' + scene[i].id);
  scene[i].scrollIntoView();
  cancelAnimationFrame(fotogramma);
  aggiornaScena();
}

function leggiIndirizzo() {
  const id = location.hash.slice(1).replace(/^note-/, '');
  const i = scene.findIndex((scena) => scena.id === id);
  vaiAdAtto(Math.max(i, 0), false);
}
window.onpopstate = leggiIndirizzo;
document.addEventListener('click', (evento) => {
  const collegamento = evento.target.closest('a[href^="#"]');
  if (!collegamento) return;
  evento.preventDefault();
  if (menu.open) menu.close();
  const i = scene.findIndex((scena) => scena.id === collegamento.hash.slice(1));
  if (collegamento.matches('.cta') && modalita === 'explore' && !corpo.classList.contains('still')) {
    history.pushState(null, '', collegamento.hash);
    scene[i].scrollIntoView({
      behavior: 'smooth'
    });
  } else vaiAdAtto(i);
  if (i >= 0) {
    scene[i].tabIndex = -1;
    scene[i].focus({
      preventScroll: true
    });
  }
});
$('#menu').onclick = $('#status').onclick = () => {
  menu.showModal();
  mostraAnteprima(attoAttuale);
  voci[attoAttuale].scrollIntoView({
    block: 'nearest'
  });
};
menu.onclick = (e) => {
  if (e.target === menu) menu.close();
};
let scomposto = false,
  espansione = 0;
const pulsanteLivelli = $('#unfold');
pulsanteLivelli.onclick = () => {
  scomposto = !scomposto;
  pulsanteLivelli.setAttribute('aria-pressed', scomposto);
  pulsanteLivelli.querySelector('b').textContent = scomposto ? 'Ricomponi' : 'Scomponi';
  richiediFotogramma();
};

function avanza(variazione) {
  const destinazione = scene[attoAttuale + variazione];
  if (!destinazione) return;
  if (modalita !== 'explore' || corpo.classList.contains('still'))
    return vaiAdAtto(attoAttuale + variazione);
  history.pushState(null, '', '#' + destinazione.id);
  destinazione.scrollIntoView({
    behavior: 'smooth'
  });
}
$('#next').onclick = () => avanza(1);
$('#prev').onclick = () => avanza(-1);
const pulsantePresentazione = $('#show');
const elementoIntero = () => document.fullscreenElement || document.webkitFullscreenElement;

function cambiaModalita(successivo) {
  const inPresentazione = successivo === 'show';
  if (inPresentazione) attoIniziale = attoAttuale;
  modalita = successivo;
  corpo.classList.toggle('present', inPresentazione);
  for (const b of document.querySelectorAll('nav button'))
    b.setAttribute('aria-pressed', modalita === b.id);
  pulsantePresentazione.querySelector('span').textContent = inPresentazione ? 'Esci' : 'Presentazione';
  pulsantePresentazione.setAttribute(
    'aria-label',
    inPresentazione ? 'Esci dalla presentazione' : 'Presentazione'
  );
  vaiAdAtto(inPresentazione ? Math.max(1, attoAttuale) : attoIniziale);
  pulsantePresentazione.blur();
  try {
    if (inPresentazione) {
      const radice = document.documentElement;
      const entra = radice.requestFullscreen || radice.webkitRequestFullscreen;
      entra?.call(radice)?.catch?.(() => {});
    } else if (elementoIntero()) {
      const esci = document.exitFullscreen || document.webkitExitFullscreen;
      esci?.call(document)?.catch?.(() => {});
    }
  } catch {}
}
pulsantePresentazione.onclick = () => cambiaModalita(modalita === 'show' ? 'explore' : 'show');
$('#explore').onclick = () => {
  if (modalita === 'show') cambiaModalita('explore');
};

function aggiornaSchermoIntero() {
  if (!elementoIntero() && modalita === 'show') cambiaModalita('explore');
}
document.addEventListener('fullscreenchange', aggiornaSchermoIntero);
document.addEventListener('webkitfullscreenchange', aggiornaSchermoIntero);
document.onkeydown = (e) => {
  if (menu.open || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === 'Escape') {
    if (modalita !== 'explore') cambiaModalita('explore');
    return;
  }
  if (modalita !== 'show' || e.target.closest('input,textarea,select,[contenteditable]')) return;
  if (e.key === ' ' && e.target.closest('button,summary,a')) return;
  const variazione = {
    ' ': 1,
    ArrowRight: 1,
    ArrowLeft: -1
  }[e.key];
  if (variazione) {
    e.preventDefault();
    vaiAdAtto(attoAttuale + variazione);
  }
};

function applicaMovimento() {
  corpo.classList.toggle('still', inPausa);
  $('#pause').classList.toggle('paused', inPausa);
  $('#pause').setAttribute('aria-label', inPausa ? 'Riprendi animazioni' : 'Pausa animazioni');
  richiediFotogramma();
}
$('#pause').onclick = () => {
  inPausa = !inPausa;
  applicaMovimento();
  vaiAdAtto(attoAttuale, false);
};
const figura = $('figure'),
  tela = $('#core');
let modello;
try {
  modello = creaModello(tela);
} catch {
  modello = null;
}
corpo.classList.toggle('no-model', !modello);
if (!modello) {
  inPausa = true;
  pulsanteLivelli.remove();
}
const lago = $('.lake'),
  foschia = $('.mist'),
  introduzione = $('#origine article'),
  spazioModello = $('.dock');
const disegnaAmbiente = creaAmbiente(scene);
const presa = $('#grip');
let trascinamento = null,
  rotazioneOrizzontale = 0,
  rotazioneVerticale = 0,
  spostamentoX = 0,
  spostamentoY = 0;

function ruota(x, y) {
  rotazioneOrizzontale += x;
  rotazioneVerticale = Math.max(-0.27, Math.min(0.62, rotazioneVerticale + y));
  richiediFotogramma();
}
presa.ondblclick = () => {
  spostamentoX = spostamentoY = rotazioneOrizzontale = rotazioneVerticale = 0;
  richiediFotogramma();
};
presa.onpointerdown = (e) => {
  presa.setPointerCapture(e.pointerId);
  trascinamento = [e.clientX, e.clientY];
};
presa.onlostpointercapture = () => (trascinamento = null);
presa.onpointermove = (e) => {
  if (!trascinamento || !presa.hasPointerCapture(e.pointerId)) return;
  const dx = e.clientX - trascinamento[0],
    dy = e.clientY - trascinamento[1];
  spostamentoX = Math.min(0.055, Math.max(-0.055, spostamentoX + (0.5 * dx) / innerWidth));
  spostamentoY = Math.min(0.042, Math.max(-0.042, spostamentoY + (0.4 * dy) / innerHeight));
  ruota(dx * 0.009, -dy * 0.006);
  trascinamento = [e.clientX, e.clientY];
};
presa.onkeydown = (e) => {
  const movimento = {
    ArrowRight: [0.16, 0],
    ArrowLeft: [-0.16, 0],
    ArrowUp: [0, 0.12],
    ArrowDown: [0, -0.12]
  }[e.key];
  if (movimento) {
    e.preventDefault();
    e.stopPropagation();
    ruota(...movimento);
  }
};
presa.onclick = (e) => {
  if (e.detail === 0) ruota(0.4, 0);
};
const limita = (x) => Math.max(0, Math.min(1, x));
const attenua = (x) => x * x * (3 - 2 * x);
const miscela = (x, y, n) => x + (y - x) * n;
let fotogramma = 0,
  ultimoTempo = 0,
  puntatore = 0,
  tempoTrascorso = 0,
  ultimoCambioLivello = -Infinity;

function richiediFotogramma() {
  if (!fotogramma && !document.hidden) fotogramma = requestAnimationFrame(aggiornaScena);
}

function apertura(limiti, fermo, tempo, riferimento) {
  const primoAtto = limiti[1];
  const altezza = innerHeight,
    larghezza = innerWidth;
  const copertina = limiti[0],
    inPresentazione = modalita === 'show';
  const interno = inPresentazione ? attoAttuale < 2 : primoAtto.bottom > 0;

  const nascosta = !modello || !interno;
  if (figura.hidden !== nascosta) figura.hidden = nascosta;
  if (!interno) return;
  const schermoPiccolo = larghezza <= 900 && !(larghezza > altezza && altezza <= 540);
  const scorrimento =
    inPresentazione || fermo ? (attoAttuale >= 1 ? 1 : 0) : limita(1 - primoAtto.top / copertina.height);
  const separazione = fermo ? scorrimento : attenua(limita((scorrimento - 0.12) / 0.84));
  espansione = fermo ? Number(scomposto) : miscela(espansione, Number(scomposto), 0.12);
  const aperturaLivelli = miscela(0.11, 0.94, espansione) * (1 - separazione) + separazione;
  const messaAFuoco = fermo ? scorrimento : attenua(limita((scorrimento - 0.34) / 0.6));
  const uscitaModello =
    inPresentazione || fermo ? 0 : limita((altezza - primoAtto.bottom - 2) / altezza);
  const dissolvenza = fermo
    ? attoAttuale
      ? 0
      : 1
    : 1 - attenua(limita((scorrimento - 0.1) * (schermoPiccolo ? 3.5 : 2.1)));
  const tempoAnimazione = fermo ? 0 : tempo;
  const posizioneMouse = fermo ? 0 : puntatore;
  pulsanteLivelli.style.opacity = dissolvenza;
  pulsanteLivelli.inert = presa.inert = dissolvenza < 0.3 || !modello;
  presa.style.pointerEvents = presa.inert ? 'none' : 'auto';
  introduzione.style.opacity = dissolvenza;
  introduzione.style.pointerEvents = dissolvenza < 0.15 ? 'none' : '';
  introduzione.style.transform = fermo ? '' : 'translateY(' + -scorrimento * altezza * 0.22 + 'px)';
  lago.style.transform = 'scale(' + (1 + messaAFuoco * 0.85 + scorrimento * 0.36) + ')';
  foschia.style.opacity = messaAFuoco;
  if (!modello || !riferimento) return;
  const latoCopertina =
    (schermoPiccolo
      ? Math.min(larghezza * 1.06, altezza * (altezza < 720 ? 0.39 : 0.46))
      : Math.min(larghezza * 0.5, altezza * 0.88)) *
    (1 - espansione * 0.18);
  const altezzaCentro = schermoPiccolo ? (altezza < 720 ? 0.247 : 0.258) : 0.47;
  const latoModello = Math.min(riferimento.width * 1.18, riferimento.height);
  const compatto = larghezza <= 900;
  const centroX = riferimento.left + riferimento.width * (compatto ? 0.29 : 0.38);
  const avanzamento = inPresentazione && attoAttuale === 0 ? 0 : separazione;
  const dimensione = miscela(latoCopertina, latoModello, avanzamento) * (1 + uscitaModello * 1.35);
  const copertinaX = larghezza * ((schermoPiccolo ? 0.5 : 0.716) + spostamentoX * (1 - espansione));
  const copertinaY = altezza * (altezzaCentro + spostamentoY * (1 - espansione));
  const x = miscela(copertinaX, centroX, avanzamento);
  const y0 = copertinaY + Math.sin(tempoAnimazione) * latoCopertina * 0.009;
  const larghezzaPresa = latoCopertina * (0.63 - espansione * 0.14);
  presa.style.width = larghezzaPresa + 'px';
  presa.style.height = latoCopertina * (0.57 + espansione * 0.25) + 'px';
  presa.style.left = copertinaX + 'px';
  presa.style.top = copertinaY + 'px';
  const y = miscela(
    y0,
    Math.min(altezza * (schermoPiccolo ? 0.39 : 0.5), riferimento.top + riferimento.height / 2),
    avanzamento
  );
  const ancoraggio =
    inPresentazione || fermo
      ? avanzamento
      : attenua(limita((scorrimento - (schermoPiccolo ? 0.62 : 0.84)) / (schermoPiccolo ? 0.23 : 0.16)));
  const spostamento = riferimento.top + riferimento.height / 2;
  const cy = fermo && !attoAttuale ? y0 + copertina.top : miscela(y, spostamento, ancoraggio);
  const latoTela = Math.round(Math.min(larghezza, altezza));
  figura.style.width = figura.style.height = latoTela + 'px';
  const larghezzaFase = compatto ? Math.min(riferimento.width * 0.43, 180) : riferimento.width * 0.31;
  const inizioEtichetta = Math.min(
    riferimento.width - larghezzaFase,
    centroX - riferimento.left + latoModello * 0.47
  );
  spazioModello.style.setProperty('--stage-left', inizioEtichetta + 'px');
  spazioModello.style.setProperty('--stage-width', larghezzaFase + 'px');
  spazioModello.style.setProperty('--step', latoModello * 0.119 + 'px');
  const guida = latoModello ? ((riferimento.left + inizioEtichetta - centroX) / latoModello) * 1000 : 0;
  figura.style.transform =
    `translate3d(${x - dimensione / 2}px,${cy - dimensione / 2}px,0) scale(${dimensione / latoTela})`;
  figura.style.opacity = 1 - attenua(limita((uscitaModello - 0.18) * 3.2));
  figura.classList.toggle('pick', avanzamento > 0.96 && uscitaModello < 0.12);
  const pixel = Math.min(
    920,
    Math.round((schermoPiccolo ? larghezza : Math.min(larghezza * 0.5, altezza * 0.88)) * 1.4)
  );
  if (!dimensione || uscitaModello >= 0.18 + 1 / 3) return;
  const rapporto = pixel / dimensione;
  modello.disegnaModello({
    dimensione,
    rapporto,
    fermo,
    rotazione:
      rotazioneOrizzontale * (1 - separazione) +
      0.64 +
      Math.sin(tempoAnimazione * 0.51) * 0.12 +
      posizioneMouse * 0.16 +
      0.25 * separazione +
      uscitaModello * 0.32,
    elevazione: Math.max(
      0.05,
      0.34 +
        rotazioneVerticale * (1 - separazione) +
        0.05 * Math.sin(tempoAnimazione * 0.7) -
        0.16 * aperturaLivelli
    ),
    inclinazione:
      -0.24 * (1 - separazione) * (1 - espansione * 0.9) + 0.028 * Math.sin(tempoAnimazione * 0.52),
    guida,
    separazione: aperturaLivelli * (1 - attenua(limita(uscitaModello * 2.9))),
    attivo: separazione > 0.88 ? Number(scene[1].dataset.phase) : -1,
    etichette: limita((avanzamento - 0.8) * 5) * (1 - uscitaModello),
    tempo: tempoAnimazione
  });
}

function aggiornaScena(ora = performance.now()) {
  fotogramma = 0;
  const altezza = innerHeight;
  const limiti = scene.map((scena) => scena.getBoundingClientRect());
  const riferimento = limiti[1].bottom > 0 || attoAttuale < 2 ? spazioModello.getBoundingClientRect() : null;
  const fermo = corpo.classList.contains('still');
  if (modalita !== 'show') {
    const i = limiti.findIndex(
      (rettangolo) => rettangolo.top <= altezza * 0.5 && rettangolo.bottom > altezza * 0.5
    );
    if (i >= 0 && i !== attoAttuale) segnaAtto(i);
  }
  disegnaAmbiente(limiti, attoAttuale, fermo || modalita === 'show', modalita === 'show', puntatore);
  if (!fermo) tempoTrascorso += Math.min(50, ora - ultimoTempo) * 0.00072;
  ultimoTempo = ora;
  apertura(limiti, fermo, tempoTrascorso, riferimento);
  if (
    !fermo &&
    !figura.hidden &&
    !menu.open &&
    attoAttuale < 2 &&
    (attoAttuale === 0 || limiti[1].top > 0 || ora - ultimoCambioLivello < 450)
  )
    richiediFotogramma();
}
tela.onpointermove = (e) =>
  (tela.style.cursor = modello?.trovaLivello(e) !== undefined ? 'pointer' : 'default');
tela.onclick = (e) => {
  const i = modello?.trovaLivello(e);
  if (i === undefined) return;
  scene[1].querySelectorAll('.stages button')[i]?.click();
};
addEventListener(
  'pointermove',
  (e) => {
    if (e.pointerType !== 'mouse') return;
    puntatore = e.clientX / innerWidth - 0.5;
    if (attoAttuale > 1 && !corpo.classList.contains('still') && !menu.open) {
      const sfondo = $('#world');
      sfondo.style.setProperty('--camera-x', -puntatore * 1.6 + 'vw');
      sfondo.style.setProperty('--camera-y', (0.5 - e.clientY / innerHeight) * 1.6 + 'vh');
    }
  },
  {
    passive: true
  }
);
menu.addEventListener('close', richiediFotogramma);
scene[1].addEventListener('layerchange', () => {
  ultimoCambioLivello = performance.now();
  richiediFotogramma();
});
$('.stages').addEventListener('click', () => {
  if (innerWidth > 900) return;
  const uscita = scene[1].querySelector('output');
  const variazione = uscita.getBoundingClientRect().bottom + 78 - innerHeight;
  if (variazione > 0)
    window.scrollBy({
      top: variazione,
      behavior: corpo.classList.contains('still') ? 'instant' : 'smooth'
    });
});
addEventListener('scroll', richiediFotogramma, {
  passive: true
});
addEventListener('resize', richiediFotogramma);
if (window.ResizeObserver) new ResizeObserver(richiediFotogramma).observe($('main'));
movimentoRidotto.addEventListener?.('change', (e) => {
  inPausa = e.matches;
  applicaMovimento();
  vaiAdAtto(attoAttuale, false);
});
document.onvisibilitychange = richiediFotogramma;
for (const sezione of scene.slice(1)) {
  try {
    preparaEsperimento(sezione);
  } catch {
    sezione.querySelector('aside').hidden = true;
    sezione.querySelector('.brief').style.display = 'block';
  }
}
corpo.classList.add('live');
applicaMovimento();
leggiIndirizzo();
