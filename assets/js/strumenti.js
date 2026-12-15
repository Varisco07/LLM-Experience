'use strict';
const trova = selettore => document.querySelector(selettore);
const radice = document.documentElement;
const percorso = document.body.classList.contains('chapter') ? '../' : '';
const intestazione = trova('.top');
const {capitoli, termini} = atlante;

trova('.top-row').insertAdjacentHTML('beforeend', `
  <div class="strumenti">
    <button id="tema"></button>
  </div>`);
intestazione.insertAdjacentHTML('beforeend','<progress aria-label="Avanzamento della lettura" max="1" value="0"></progress>');
document.body.insertAdjacentHTML('beforeend', `
  <button id="cima" hidden aria-label="Torna in cima" title="Torna in cima">↑</button>
  <div id="definizione" role="tooltip" hidden></div>`);
// Riparte sempre dai percorsi originali, anche dopo più cambi di tema.
function immagineDelTema(indirizzo) {
  return radice.classList.contains('chiaro')
    ? indirizzo.split('assets/images/').join('assets/images/chiaro/')
    : indirizzo;
}

function impostaTema(chiaro) {
  radice.classList.toggle('chiaro', chiaro);
  for (const elemento of document.querySelectorAll('main img, link[rel="icon"]')) {
    for (const attributo of ['srcset', 'src', 'href']) {
      if (!elemento.hasAttribute(attributo)) continue;
      elemento.dataset[attributo] ??= elemento.getAttribute(attributo);
      elemento.setAttribute(attributo, immagineDelTema(elemento.dataset[attributo]));
    }
  }
  const tema = trova('#tema');
  tema.title = chiaro ? 'Tema scuro' : 'Tema chiaro';
  tema.setAttribute('aria-label',tema.title);
  tema.innerHTML = `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="${chiaro ? 'M20 15a9 9 0 0 1-11-11A9 9 0 1 0 20 15Z' : 'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5'}"/></svg>`;
  try { localStorage.setItem('tema', chiaro ? 'chiaro' : 'scuro'); } catch {}
}
let preferenza;
try { preferenza = localStorage.getItem('tema'); } catch {}
impostaTema(preferenza === 'chiaro');
trova('#tema').onclick = () => impostaTema(!radice.classList.contains('chiaro'));

function aggiornaLettura() {
  const distanza = radice.scrollHeight - innerHeight;
  trova('.top progress').value = distanza > 0 ? scrollY / distanza : 1;
  trova('#cima').hidden = scrollY < 400;
  if (!document.querySelector('.termine:hover')) trova('#definizione').hidden = true;
}
addEventListener('scroll', aggiornaLettura, {passive:true});
addEventListener('resize', aggiornaLettura);
if ('ResizeObserver' in window) new ResizeObserver(aggiornaLettura).observe(document.body);
trova('#cima').onclick = () => {
  trova('.brand').focus({preventScroll:true});
  scrollTo(0,0);
};
if ('IntersectionObserver' in window) {
  const osservatore = new IntersectionObserver(voci => {
    for (const voce of voci) if (voce.isIntersecting) {
      voce.target.classList.add('apparsa');
      osservatore.unobserve(voce.target);
    }
  });
  document.querySelectorAll('.chapter-section,.universe,.attivita').forEach(elemento => osservatore.observe(elemento));
}

// Ignora accenti e maiuscole nel confronto con i termini del glossario.
const normalizza = testo => testo.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();

if (!document.body.classList.contains('chapter')) {
  trova('.strumenti').insertAdjacentHTML('afterbegin', `<button id="presenta" aria-label="Presentazione" title="Presentazione"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 4l13 8-13 8z"/></svg>Presentazione</button>`);
  document.body.insertAdjacentHTML('beforeend', `<dialog id="schermo" aria-label="Presentazione">
    <button class="chiudi">Esci</button>
    <div id="diapositiva" aria-live="polite"></div>
    <div class="comandi"><button id="prima">← Indietro</button><button id="dopo">Avanti →</button></div>
  </dialog>`);
  trova('#schermo .chiudi').onclick = () => trova('#schermo').close();
  const schermata = trova('#schermo');
  const schede = [{titolo:'LLM ed Educazione Civica', sintesi:'Come impara una rete neurale, come genera una risposta e quali responsabilità abbiamo quando usiamo le sue previsioni per prendere decisioni.',immagine:'assets/images/hero.webp'}, ...capitoli];
  let posizione = 0;
  function mostraScheda(indice) {
    posizione = Math.max(0, Math.min(indice, schede.length-1));
    const {titolo,sintesi,immagine,domanda} = schede[posizione];
    trova('#diapositiva').innerHTML = `<div><p class="eyebrow">${posizione+1} / ${schede.length}</p>
      <h2></h2><p></p><strong></strong></div><img alt="" src="${percorso+immagineDelTema(immagine)}">`;
    trova('#diapositiva h2').textContent = titolo;
    trova('#diapositiva h2 + p').textContent = sintesi;
    trova('#diapositiva strong').textContent = domanda || '';
    trova('#prima').disabled = posizione === 0;
    trova('#dopo').textContent = posizione === schede.length-1 ? 'Fine' : 'Avanti →';
    schermata.scrollTop = 0;
  }
  trova('#presenta').onclick = () => {
    const pagina = location.pathname;
    mostraScheda(Math.max(0, schede.findIndex(voce => pagina.endsWith('/'+voce.pagina))));
    schermata.showModal();
  };
  trova('#prima').onclick = () => mostraScheda(posizione-1);
  trova('#dopo').onclick = () => posizione === schede.length-1 ? schermata.close() : mostraScheda(posizione+1);
  schermata.onkeydown = evento => {
    if (evento.key === 'ArrowRight') mostraScheda(posizione+1);
    if (evento.key === 'ArrowLeft') mostraScheda(posizione-1);
  };
}

// Sostituisce solo nodi di testo, lasciando intatti link, formule e titoli.
function preparaGlossario() {
  const nota = trova('#definizione');
  const dizionario = new Map(Object.entries(termini).map(([nome,testo]) => [normalizza(nome),testo]));
  dizionario.set('llm','LLM significa Large Language Model. È un modello che impara dai testi e prova a prevedere il pezzo successivo.');
  // Safari prima di 16.4 non supporta il controllo all’indietro nelle espressioni regolari.
  const modello = new RegExp('\\b('+[...dizionario.keys()].join('|')+')\\b','gi');
  function mostraNota(pulsante) {
    const area = pulsante.getBoundingClientRect();
    nota.textContent = dizionario.get(normalizza(pulsante.textContent));
    nota.hidden = false;
    nota.style.left = Math.max(10, Math.min(area.left,innerWidth-nota.offsetWidth-10))+'px';
    nota.style.top = (area.bottom+nota.offsetHeight+12 < innerHeight ? area.bottom+8 : area.top-nota.offsetHeight-8)+'px';
  }
  for (const paragrafo of document.querySelectorAll('.chapter-section p,.intro p,.chapter-head p')) {
    if (paragrafo.closest('#confronto,.eyebrow')) continue;
    const usati = new Set();
    for (const nodo of [...paragrafo.childNodes]) {
      if (nodo.nodeType !== Node.TEXT_NODE) continue;
      const parti = nodo.data.split(modello);
      if (parti.length < 2) continue;
      nodo.replaceWith(...parti.map((parte,indice) => {
        const chiave = normalizza(parte);
        if (indice%2===0 || usati.has(chiave)) return parte;
        usati.add(chiave);
        const pulsante = document.createElement('button');
        pulsante.className = 'termine';
        pulsante.textContent = parte;
        pulsante.setAttribute('aria-describedby','definizione');
        pulsante.onmouseenter = pulsante.onfocus = pulsante.onclick = () => mostraNota(pulsante);
        pulsante.onmouseleave = pulsante.onblur = () => nota.hidden = true;
        return pulsante;
      }));
    }
  }
  document.addEventListener('keydown', evento => { if (evento.key==='Escape') nota.hidden=true; });
  document.addEventListener('click', evento => { if (!evento.target.closest('.termine')) nota.hidden=true; });
}
preparaGlossario();

function preparaGrafici(contenitore) {
  const confronti = [
    ['Per reddito','Quante persone fanno un lavoro che l’IA potrebbe cambiare?',
      [['Paesi a basso reddito',11],['Paesi ad alto reddito',34]]],
    ['Per genere','Nel mondo, quante persone fanno i lavori che l’IA potrebbe cambiare di più?',
      [['Donne',4.7],['Uomini',2.4]]],
    ['Genere e reddito','Nei Paesi ad alto reddito, quante persone fanno i lavori che l’IA potrebbe cambiare di più?',
      [['Donne',9.6],['Uomini',3.5]]]
  ];
  contenitore.innerHTML = '<div class="comandi"></div><div id="barre" aria-live="polite"></div>';
  function disegna(indice) {
    const [,titolo,dati] = confronti[indice];
    const formato = numero => numero.toLocaleString('it-IT',{maximumFractionDigits:1});
    const limite = indice === 0 ? 40 : 10;
    const scarto = Math.abs(dati[0][1]-dati[1][1]);
    trova('#barre').innerHTML = `<h3>${titolo}</h3><small>Scala da 0 a ${limite}%</small>` +
      dati.map(([gruppo,quota]) => `<div class="dato">${gruppo} <b>${formato(quota)}%</b>
        <div><i style="width:${100*quota/limite}%"></i></div></div>`).join('') +
      `<strong>Differenza di ${formato(scarto)} punti percentuali</strong>`;
    contenitore.querySelectorAll('button').forEach((pulsante,numero) => pulsante.setAttribute('aria-pressed',numero===indice));
  }
  confronti.forEach(([nome],indice) => {
    const pulsante = document.createElement('button');
    pulsante.textContent = nome;
    pulsante.onclick = () => disegna(indice);
    trova('#confronto .comandi').append(pulsante);
  });
  disegna(0);
}
if (trova('#confronto')) preparaGrafici(trova('#confronto'));

// Ricorda solo il capitolo sul dispositivo, anche se il sito è in una sottocartella.
function aggiornaRipresa() {
  trova('.riprendi')?.remove();
  const attuale = capitoli.find(voce => location.pathname.endsWith('/' + voce.pagina));
  try {
    const ultimo = capitoli.find(voce => voce.pagina === localStorage.getItem('ultimoCapitolo'));
    if (attuale) localStorage.setItem('ultimoCapitolo', attuale.pagina);
    if (ultimo && trova('.hero-copy')) {
      const riprendi = document.createElement('a');
      riprendi.className = 'riprendi';
      riprendi.href = ultimo.pagina;
      riprendi.textContent = 'Riprendi da “' + ultimo.titolo + '”';
      trova('.hero-copy').append(riprendi);
    }
  } catch {}
}
addEventListener('pageshow', aggiornaRipresa);

if (trova('.simulatore')) {
  const spiegazioni = {
    recuperarla: 'Ha senso. Se hai dimenticato la password, puoi chiederne una nuova.',
    ricordarla: 'Anche questa funziona. La stessa frase può continuare in più modi.',
    stamparla: 'La grammatica va bene, ma come fai a stamparla se non la ricordi? Anche un chatbot può scrivere una frase corretta che non ha senso.'
  };
  const opzioni = document.querySelectorAll('.simulatore button');
  for (const scelta of opzioni) {
    scelta.onclick = () => {
      for (const opzione of opzioni) opzione.setAttribute('aria-pressed', opzione === scelta);
      trova('#parola').textContent = scelta.textContent + '.';
      trova('#spiegazione').textContent = spiegazioni[scelta.textContent];
    };
  }
}

if (trova('.chapter-aside')) {
  const elenco = trova('.chapter-aside ol');
  const voci = Array.from(elenco.querySelectorAll('a'));
  const sezioni = voci.map(voce => document.getElementById(voce.hash.slice(1)));
  const apri = document.createElement('button');
  apri.textContent = 'In questo capitolo';
  elenco.id = 'sezioni';
  apri.setAttribute('aria-controls', elenco.id);
  apri.setAttribute('aria-expanded', 'false');
  elenco.before(apri);
  apri.onclick = () => apri.setAttribute('aria-expanded', apri.getAttribute('aria-expanded') !== 'true');
  elenco.onclick = () => apri.setAttribute('aria-expanded', 'false');

  // Evidenzia l’ultimo titolo che ha superato il primo terzo dello schermo.
  let precedente;
  function indicaSezione() {
    let indice = 0;
    sezioni.forEach((sezione, posizione) => {
      if (sezione && sezione.getBoundingClientRect().top <= innerHeight / 3) indice = posizione;
    });
    if (precedente === voci[indice]) return;
    precedente?.removeAttribute('aria-current');
    precedente = voci[indice];
    precedente?.setAttribute('aria-current', 'location');
  }
  addEventListener('scroll', indicaSezione, {passive:true});
  indicaSezione();
}
