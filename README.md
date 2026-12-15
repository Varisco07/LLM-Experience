# LLM-Experience

## Dentro un LLM · The Intelligence Journey

Apri [index.html](index.html). In **Esplora** scorri o usa le frecce in basso. L’indice include le anteprime delle scene su desktop e porta ai dieci atti, all’[atlante originale](atlante.html#esplora) e alle slide. Il menu **Dispense** apre i singoli capitoli o il [sommario delle sedici dispense](dispense.html). **Lettura** espande esempi, spiegazioni e riferimenti. Senza JavaScript apri manualmente «Nota tecnica».

**Presentazione** avvia la proiezione dalla scena corrente. Frecce destra e sinistra, spazio o pulsanti in basso controllano il passaggio. Nei campi di testo le frecce rimangono disponibili. Esc o Esplora riportano al punto di partenza. Se il browser nega lo schermo intero resta la vista a scena singola. Sui proiettori piccoli puoi scorrere in verticale. Ripristina riavvia la prova. Il comando di pausa ferma il movimento. Per PC lenti seleziona Indice → Grafica → Leggera.

Per due schermi apri Indice → Apri regia, sposta la finestra sul monitor del relatore e avvia Presentazione nella finestra principale. La regia usa il riferimento diretto alla finestra della stessa origine. Richiede popup consentiti e non funziona tra computer diversi. Il timer parte all’apertura. Oscura / mostra copre lo schermo. Chiudendo la regia la copertura si disattiva.

## Come esplorare il modello

In copertina usa **Scomponi** e **Ricomponi** per osservare la struttura. Scorri dal lago verso il modello oppure premi **Inizia il viaggio**. Seleziona un piano, il suo nome o le frecce accanto alla fase. Ogni fase mostra cosa accade alla frase. Su telefono il testo segue il disegno. Trascina il modello in copertina per spostarlo e ruotarlo. Un doppio clic lo ricentra. Puoi anche usare le frecce dopo averlo selezionato con Tab. I passaggi fra le scene usano fotografie locali e una superficie di punti e linee in Canvas. Il profilo Leggera disattiva le transizioni. Il collegamento **Torna al viaggio** riporta alla scena associata nella mappa.

Il profilo Bilanciata limita la risoluzione del disegno. Cinema aumenta il dettaglio. Leggera mostra stati fermi. La preferenza di movimento ridotto del dispositivo viene rispettata. Le simulazioni lavorano nel browser su esempi didattici. Le frasi digitate restano nella pagina. Non serve un account o un servizio di intelligenza artificiale.

Il percorso principale si trova in `index.html`. Le regole grafiche sono in `assets/css/viaggio.css`. Il disegno viene da `assets/js/modello.js`, gli esperimenti da `assets/js/lab.js` e la navigazione da `assets/js/viaggio.js`. Le immagini di scena e le alternative statiche sono in `assets/images/viaggio/`. Le figure dei capitoli conservano i due temi originali.

## Copia locale e GitHub Pages

Estrai tutto lo ZIP, inclusa la cartella nascosta .github. Da questa cartella puoi usare un server statico, per esempio `python3 -m http.server 4173 --bind 127.0.0.1`, e aprire http://127.0.0.1:4173/ anche senza rete. Nessuna compilazione. Le sole fonti esterne richiedono internet. Il test locale è stato svolto via HTTP.

In Settings → Pages → Source scegli GitHub Actions. Usa un branch di revisione. Dopo l’approvazione, il push su main esegue .github/workflows/pages.yml e pubblica la radice. Controlla prima i file, compresi quelli di documentazione. Verifica poi Actions, l’indirizzo prodotto dal deploy e il collegamento #previsione. Il workflow check.yml è separato e interviene sulle pull request.

[Mappa](docs/content-map.md) · [Storyboard](docs/storyboard.md) · [Test e valutazioni](docs/quality-report.md)

## Archivio del progetto originale

Le indicazioni successive su tema, slide e glossario riguardano l’atlante e i capitoli. I collegamenti pubblici puntano alla versione online del progetto e non attestano la pubblicazione di questo aggiornamento.


**[Apri il sito](https://varisco07.github.io/LLM-Experience/) · [Scarica le slide](https://varisco07.github.io/LLM-Experience/assets/presentazione.pdf)**

Come fa una rete neurale a imparare dai dati? Perché una risposta convincente può essere falsa? Chi risponde delle decisioni prese con l’IA? Il progetto della classe **5Bi** collega il funzionamento dei modelli linguistici alle conseguenze del loro uso a scuola, sul lavoro e nella società.

## Percorsi di lettura

| Percorso | Capitoli |
| --- | --- |
| Le basi | [Apprendimento](pages/fondamenti.html) · [Verifica degli errori](pages/uomo-macchina.html) · [Coscienza](pages/coscienza.html) · [Ruolo umano](pages/umanita.html) |
| I chatbot | [Modelli linguistici](pages/llm.html) · [AGI e ASI](pages/agi-asi.html) · [Infrastrutture](pages/infrastrutture.html) · [Sicurezza](pages/ai-safety.html) |
| Etica e società | [Etica e privacy](pages/etica.html) · [Diritti e AI Act](pages/societa.html) · [Lavoro](pages/lavoro.html) · [Economia](pages/economia.html) |
| Futuro e risorse | [Scenari](pages/futuro.html) · [Competenze](pages/competenze.html) · [Conclusioni e dibattito](pages/conclusioni.html) · [Fonti e glossario](pages/fonti.html) |

## Uso offline

Scarica il repository come ZIP, estrailo e apri `atlante.html`. Mantieni insieme le cartelle `pages` e `assets`. Il sito usa HTML, CSS, JavaScript e font locali. Per consultare le fonti esterne serve una connessione.

- Nell’atlante **Presentazione** apre le slide. Nelle dispense il comando è assente. Usa le frecce per navigare ed Esc per uscire.
- **Tema e ripresa della lettura** salvano le preferenze nel browser quando la memoria locale è disponibile.
- **Glossario**: i termini sottolineati nei capitoli mostrano la definizione al passaggio del mouse o al tocco.

## Sviluppo e pubblicazione

La [guida al codice](GUIDA-CODICE.md) contiene l’albero del repository, il flusso dei dati e la spiegazione delle funzioni più complesse.

Per una modifica crea un ramo `feature/` da `main`. Dopo aver modificato i capitoli, esegui dalla radice con Node.js.

```sh
for file in assets/js/*.js; do node --check "$file" || exit 1; done
git diff --check
```

`assets/js/indice.js` è un file di dati statico: contiene titoli, sintesi, domande aperte e definizioni usati da presentazione, glossario e ripresa della lettura. Se cambi il titolo, la sintesi o la domanda aperta di un capitolo, aggiorna a mano le voci corrispondenti. Il PDF è un file separato e va aggiornato a parte se cambiano le slide. Apri una pull request verso `main`. [GitHub Actions](https://github.com/Varisco07/LLM-Experience/actions) verifica pagine, percorsi, ancore e indice. Su `main` pubblica il sito su GitHub Pages con il workflow dedicato.

## Autori e materiali

Nicolò Varisco e Manuel Greco, classe 5Bi. [Crediti e licenze](CREDITS.md) · [Come abbiamo usato l’IA](pages/conclusioni.html)
