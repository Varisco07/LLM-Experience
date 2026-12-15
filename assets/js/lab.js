function preparaEsperimento(sezione) {
  const contenitore = sezione.querySelector('.lab');
  const risultato = document.createElement('output');
  risultato.addEventListener('animationend', () => risultato.classList.remove('changed'));
  new MutationObserver(() => risultato.classList.add('changed')).observe(risultato, {
    childList: true
  });
  const comandi = document.createElement('div');
  comandi.style.display = 'contents';
  contenitore.replaceChildren(comandi, risultato);
  function creaPulsante(etichetta, azione) {
    const elemento = document.createElement('button');
    elemento.textContent = etichetta;
    elemento.onclick = azione;
    comandi.append(elemento);
    return elemento;
  }
  function creaScelte(etichette, spiega, inizio = 0) {
    const pulsanti = etichette.map((etichetta, i) => creaPulsante(etichetta, () => scegli(i)));
    function scegli(i) {
      pulsanti.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
      risultato.textContent = spiega(i);
      if (sezione.id === 'esplora') sezione.querySelector('.dock').dataset.label = etichette[i];
    }
    scegli(inizio);
  }
  switch (sezione.id) {
    case 'esplora': {
      const fasi = sezione.querySelector('.stages');
      const [indietro, successivo] = sezione.querySelectorAll('.phases button');
      const nomi = ['Input', 'Token', 'Embedding', 'Modello', 'Attention', 'Previsione', 'Risposta'];
      const spiegazioni = [
        '«Il cielo è» entra come testo insieme alle istruzioni disponibili.',
        'Il tokenizer converte i frammenti in identificatori numerici.',
        'Ogni identificatore richiama un vettore. Il modello incorpora anche informazioni sulla posizione.',
        'Una serie di blocchi trasforma i vettori. Dentro ogni blocco operano attenzione e reti feed-forward.',
        'Alla posizione di «è» una testa potrebbe dare peso a «cielo» per aggiornare la rappresentazione.',
        'Dai punteggi si ottengono probabilità. «Blu» è una possibile continuazione.',
        'Con «Il cielo è blu» il modello ripete il calcolo per generare il token successivo.'
      ];
      function seleziona(indice) {
        sezione.dataset.phase = indice;
        [...fasi.children].forEach((elemento, j) => elemento.setAttribute('aria-pressed', j === indice));
        sezione.querySelector('aside h3').innerHTML =
          '<span>0' + (indice + 1) + '</span>' + nomi[indice];
        risultato.textContent = spiegazioni[indice];
        const esempio = sezione.querySelector('.sample');
        const esempi = [
          ['Il cielo è'],
          ['Il', '·cielo', '·è'],
          ['Il  →  [0,2   −0,4   0,7   …]'],
          ['vettori', 'blocco 1', '…', 'blocco N'],
          ['cielo', '←', 'è'],
          ['blu  52%', 'sereno  31%', 'altro  17%'],
          ['Il cielo è', 'blu']
        ];
        esempio.replaceChildren();
        for (const token of esempi[indice]) {
          const parte = document.createElement('span');
          parte.textContent = token;
          esempio.append(parte);
        }
        esempio.dataset.step = indice;
        indietro.disabled = indice === 0;
        successivo.disabled = indice === 6;
        sezione.dispatchEvent(new Event('layerchange'));
      }
      fasi.replaceChildren();
      nomi.forEach((nome, indice) => {
        const elemento = creaPulsante(nome, () => seleziona(indice));
        elemento.innerHTML = '<span>0' + (indice + 1) + '</span>' + nome;
        fasi.append(elemento);
      });
      indietro.onclick = () => seleziona(Number(sezione.dataset.phase) - 1);
      successivo.onclick = () => seleziona(Number(sezione.dataset.phase) + 1);
      seleziona(0);
      break;
    }
    case 'token': {
      const campo = document.createElement('input');
      campo.maxLength = 120;
      campo.setAttribute('aria-label', 'Frase da dividere, massimo 120 caratteri');
      comandi.append(campo);
      const frammenti = document.createElement('div');
      function dividi() {
        frammenti.replaceChildren();
        const unita = campo.value.match(/[\p{L}\p{M}]{1,4}|./gu) || [];
        let scarto = 0;
        unita.forEach((token, i) => {
          const inizio = scarto;
          scarto += token.length;
          const parte = document.createElement('button');
          parte.textContent = token.replace(/ /g, '·');
          parte.style.background = ['#ccdcff', '#bfeee2', '#ffdeb9'][i % 3];
          parte.onclick = () => {
            for (const frammento of frammenti.children)
              frammento.classList.toggle('picked', frammento === parte);
            campo.focus();
            campo.setSelectionRange(inizio, inizio + token.length);
          };
          frammenti.append(parte);
        });
        risultato.textContent = unita.length
          ? unita.length +
            ' token simulati · Gli spazi contano. Un tokenizer reale può dare confini diversi.'
          : 'Inserisci una frase.';
      }
      campo.oninput = dividi;
      for (const esempio of ['Incredibile!', 'L’IA scrive.'])
        creaPulsante(esempio, () => {
          campo.value = esempio;
          dividi();
        });
      comandi.append(frammenti);
      campo.value = 'Incredibile!';
      dividi();
      break;
    }
    case 'vettori':
    case 'attenzione': {
      const mappa = sezione.id === 'vettori';
      const etichette = mappa
        ? ['gatto', 'cane', 'tigre', 'bus', 'treno', 'tram']
        : ['Ada', 'legge', 'perché', 'lei', 'ama', 'i', 'libri'];
      const posizioni = mappa
        ? [
            [65, 48],
            [115, 90],
            [40, 124],
            [249, 106],
            [218, 60],
            [281, 40]
          ]
        : etichette.map((_, i) => [22 + i * 46, 116]);
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('aria-hidden', 'true');
      comandi.append(svg);
      let zoom = 1,
        selezionato = 0;
      function traccia(i) {
        selezionato = i;
        const [x, y] = posizioni[i];
        const vx = zoom === 1 ? 0 : Math.min(160, Math.max(0, x - 80));
        const vy = zoom === 1 ? 0 : Math.min(80, Math.max(0, y - 40));
        svg.setAttribute('viewBox', [vx, vy, 320 / zoom, 160 / zoom].join(' '));
        const pesi = [
          [1],
          [0.8, 0.2],
          [0.2, 0.6, 0.2],
          [0.75, 0.1, 0.05, 0.1],
          [0.25, 0.1, 0.05, 0.5, 0.1],
          [0.05, 0.05, 0.05, 0.1, 0.65, 0.1],
          [0.1, 0.3, 0.05, 0.05, 0.3, 0.15, 0.05]
        ];
        const vicini = [];
        svg.replaceChildren();
        function creaForma(tipo, attributi, etichetta = '') {
          const elemento = document.createElementNS(svg.namespaceURI, tipo);
          Object.entries(attributi).forEach(([chiave, valore]) => elemento.setAttribute(chiave, valore));
          elemento.textContent = etichetta;
          svg.append(elemento);
          return elemento;
        }
        posizioni.forEach(([a, b], j) => {
          if (i === j) return;
          const peso = mappa ? (Math.hypot(x - a, y - b) < 100 ? 0.6 : 0) : pesi[i][j];
          if (!peso) return;
          vicini.push(etichette[j]);
          creaForma('path', {
            d: mappa
              ? 'M' + x + ' ' + y + ' L' + a + ' ' + b
              : 'M' + x + ' ' + y + ' Q' + (a + x) / 2 + ' ' + (105 - 34 * (i - j)) + ' ' + a + ' ' + b,
            fill: 'none',
            stroke: 'var(--blue)',
            opacity: 0.23 + peso,
            'stroke-width': 0.65 + peso * 4
          });
        });
        posizioni.forEach(([a, b], j) => {
          const colore = i === j ? 'var(--blue)' : 'currentColor';
          if (i === j) {
            creaForma('circle', {
              cx: a,
              cy: b,
              r: 12,
              stroke: colore,
              fill: colore,
              'fill-opacity': 0.14,
              'stroke-width': 0.5
            });
          }
          if (!mappa && pesi[i][j]) {
            creaForma(
              'text',
              {
                x: a,
                y: b + 32,
                fill: colore,
                'text-anchor': 'middle',
                'font-size': 9
              },
              Math.round(pesi[i][j] * 100) + '%'
            ).onclick = () => pulsanti[j].click();
          }
          creaForma('circle', {
            cx: a,
            cy: b,
            r: i === j ? 7 : 4,
            fill: colore
          }).onclick = () => pulsanti[j].click();
          creaForma(
            'text',
            {
              x: a,
              y: b + 19,
              fill: colore,
              'text-anchor': 'middle',
              'font-size': 12
            },
            etichette[j]
          ).onclick = () => pulsanti[j].click();
        });
        return mappa
          ? etichette[i] + ' · Vicini nella mappa 2D illustrativa: ' + vicini.join(', ') + '.'
          : [
              'Ada apre la frase. Nessun token precedente.',
              'Chi legge? Il soggetto Ada ha il peso maggiore.',
              'La congiunzione introduce una causa per «legge».',
              'Il legame più forte indica Ada, possibile referente di «lei».',
              'Il verbo si lega al soggetto «lei».',
              'L’articolo segue il verbo «ama».',
              '«Libri» richiama sia «legge» sia «ama».'
            ][i] + ' Pesi illustrativi, non misurati.';
      }
      let pulsanti = [];
      creaScelte(etichette, traccia, mappa ? 0 : 3);
      pulsanti = [...comandi.querySelectorAll('button')];
      if (mappa) {
        const pulsanteZoom = creaPulsante('Ingrandisci ×2', () => {
          zoom = 3 - zoom;
          pulsanteZoom.textContent = zoom === 2 ? 'Riduci ×1' : 'Ingrandisci ×2';
          traccia(selezionato);
        });
        pulsanteZoom.className = 'zoom';
      }
      break;
    }
    case 'previsione': {
      let frase = 'Il cielo',
        passo = 0;
      const opzioni = [
        ['è', 'sembra', 'diventa'],
        ['blu', 'grigio', 'rosso'],
        ['oggi', 'al tramonto', 'a dicembre'],
        ['.', '!', '?']
      ];
      const etichetta = document.createElement('label');
      etichetta.textContent = 'Variabilità della risposta ';
      const cursore = document.createElement('input');
      cursore.type = 'range';
      cursore.min = 0.2;
      cursore.max = 2;
      cursore.step = 0.1;
      cursore.value = 1;
      etichetta.append(cursore);
      contenitore.prepend(etichetta);
      function aggiorna() {
        etichetta.firstChild.data = 'Variabilità della risposta ' + cursore.value;
        const punteggiGrezzi =
          passo === 2 && frase.endsWith('rosso') ? [1.5, 2.7, 0.5] : [2.6, 1.7, 0.8];
        const punteggi = punteggiGrezzi.map((n) => Math.exp(n / cursore.value));
        const somma = punteggi.reduce((a, b) => a + b);
        comandi.replaceChildren();
        risultato.textContent = frase + (passo === 4 ? '　Fine della frase.' : ' …');
        opzioni[passo]?.forEach((parola, i) => {
          const percentuale = ((100 * punteggi[i]) / somma).toFixed(1) + '%';
          const scelta = creaPulsante(parola + '　' + percentuale, () => {
            frase += (passo < 3 ? ' ' : '') + parola;
            passo++;
            aggiorna();
            (comandi.firstChild || sezione.querySelector('.reset')).focus();
          });
          scelta.replaceChildren(document.createTextNode(parola));
          const numero = document.createElement('span');
          numero.textContent = percentuale.replace('.', ',');
          scelta.append(numero);
          scelta.className = 'bar';
          scelta.style.setProperty('--amount', percentuale);
        });
      }
      cursore.oninput = aggiorna;
      aggiorna();
      break;
    }
    case 'contesto': {
      const coda = ['Destinazione Roma', 'Partenza lunedì'];
      const posti = document.createElement('ol');
      posti.className = 'memory';
      comandi.append(posti);
      const messaggi = [
        'Due persone',
        'In treno',
        'Rientro venerdì',
        'Visita al museo',
        'Pranzo al parco',
        'Arrivo alle 10'
      ];
      let indiceMessaggio = 0;
      const indicatore = document.createElement('progress');
      indicatore.max = 4;
      indicatore.setAttribute('aria-label', 'Spazio occupato');
      comandi.append(indicatore);
      function aggiornaVista() {
        const escluso = coda.length > 4 ? coda.shift() : '';
        indicatore.value = coda.length;
        posti.replaceChildren();
        for (let i = 0; i < 4; i++) {
          const posto = document.createElement('li');
          posto.textContent = coda[i] || '—';
          posti.append(posto);
        }
        risultato.textContent =
          coda.length +
          '/4 posti occupati. ' +
          (escluso
            ? 'Fuori contesto: ' + escluso + '.'
            : coda.length === 4
              ? 'Il prossimo messaggio sostituirà il più vecchio.'
              : 'Aggiungi un messaggio per riempire la finestra.');
      }
      creaPulsante('+ Messaggio', () => {
        coda.push(messaggi[indiceMessaggio++ % messaggi.length]);
        aggiornaVista();
      });
      aggiornaVista();
      break;
    }
    case 'training': {
      let parametro = 0;
      const grafico = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      grafico.setAttribute('viewBox', '0 0 360 136');
      grafico.setAttribute('aria-hidden', 'true');
      grafico.innerHTML =
        '<path d="M20 6V115H338M20 61H338M20 7H338" stroke="currentColor" opacity=".3" fill="none"/><path d="M20 7Q178 223 336 7" stroke="var(--blue)" stroke-width="2.5" fill="none"/><g fill="currentColor" font-size="10"><text x="1" y="12">4</text><text x="1" y="65">2</text><text x="1" y="118">0</text><text x="17" y="133">0</text><text x="138" y="133">coefficiente = 2</text><text x="332" y="133">4</text><text x="144" y="18">Errore</text></g><circle cx="20" cy="7" r="6" fill="var(--amber)" stroke="white"/>';
      comandi.append(grafico);
      const indicatore = document.createElement('progress');
      indicatore.max = 4;
      indicatore.setAttribute('aria-label', 'Errore di addestramento');
      comandi.append(indicatore);
      const misure = document.createElement('dl');
      misure.className = 'metrics';
      misure.setAttribute('aria-live', 'polite');
      comandi.append(misure);
      function valutaCoefficiente() {
        indicatore.value = (parametro - 2) ** 2;
        grafico.querySelector('circle').style.transform =
          'translate(' + parametro * 79 + 'px,' + (108 - 27 * indicatore.value) + 'px)';
        misure.replaceChildren();
        for (const [nome, valore] of [
          ['Coefficiente del modello', parametro],
          ['Errore', indicatore.value],
          ['Prova · x = 3', 3 * parametro]
        ]) {
          const gruppo = document.createElement('div'),
            etichetta = document.createElement('dt'),
            esito = document.createElement('dd');
          etichetta.textContent = nome;
          esito.textContent = valore.toLocaleString('it-IT', {
            maximumFractionDigits: 5
          });
          if (valore > 0 && valore < 0.00001) esito.textContent = '< 0,00001';
          gruppo.append(etichetta, esito);
          misure.append(gruppo);
        }
        risultato.textContent =
          'Per x = 1 il coefficiente è anche la previsione. Obiettivo 2. Sul dato di prova il risultato atteso è 6.';
      }
      creaPulsante('Correggi la previsione', () => {
        parametro -= 0.5 * (parametro - 2);
        valutaCoefficiente();
      });
      valutaCoefficiente();
      break;
    }
    case 'verifica': {
      const affermazioni = [
        'Il lavoro è del 2017',
        'Lo ha scritto Vaswani',
        'Ha vinto il Nobel per il Transformer nel 2018'
      ];
      const risposte = [
        'Corretto. La prima versione su arXiv risale a giugno 2017.',
        'Incompleto. Ashish Vaswani è il primo di otto autori.',
        'Inventato. Nessun Nobel del 2018 è stato assegnato per il Transformer.'
      ];
      risultato.textContent = 'Scegli una frase per verificare la risposta.';
      affermazioni.forEach((testo, i) => {
        const affermazione = creaPulsante(testo, () => {
          comandi
            .querySelectorAll('button')
            .forEach((elemento) => elemento.setAttribute('aria-pressed', elemento === affermazione));
          risultato.textContent = risposte[i];
        });
      });
      break;
    }
    case 'persone':
      creaScelte(
        ['Lavoro', 'Creatività', 'Scuola', 'Società'],
        (i) =>
          [
            'Un sistema smista le richieste. Può sostituire la classificazione manuale. Agli operatori servono competenze per riconoscere e correggere gli errori.',
            'Una grafica confronta bozze generate. Prima di pubblicare controlla licenze, diritti sulle immagini e attribuzioni.',
            'Una classe confronta due soluzioni. Il docente valuta il ragionamento e protegge i dati degli studenti evitando di caricare elaborati identificabili.',
            'Un comune usa riassunti per esaminare domande di contributo. Il funzionario verifica gli originali e spiega come chiedere un riesame.'
          ][i]
      );
      break;
    case 'futuro':
      creaScelte(
        ['Accesso condiviso', 'Due velocità', 'Uso selettivo'],
        (i) =>
          [
            'La scuola offre strumenti accessibili e laboratori guidati. Il consiglio di istituto verifica se migliorano autonomia e inclusione.',
            'Solo chi può pagare ha accesso alle funzioni avanzate. Valutare il prodotto finale rischia di premiare il reddito familiare.',
            'La classe usa il modello per confrontare ipotesi e sostiene una prova autonoma. Il docente misura anche errori, costi e consumo di risorse.'
          ][i]
      );
      break;
  }
  sezione.querySelector('.reset').onclick = () => {
    preparaEsperimento(sezione);
    sezione.querySelector('.stages button,.lab button')?.focus({
      preventScroll: true
    });
  };
}
