# LLM-Experience

## Dentro un LLM · The Intelligence Journey

[IA ed etica](dispense.html) propone un caso interattivo su scuola e privacy. La [consegna](dispense.html#consegna) riporta i requisiti del progetto.

Apri [la home](index.html). In **Esplora** scorri o usa le frecce. **Approfondimenti** apre i testi del tema corrente. Dal selettore puoi raggiungere ogni argomento, incluse le fonti e il glossario nell’atto 08. In **Lettura** i testi sono già aperti. [IA e LLM](ia.html) introduce i concetti di base. I vecchi indirizzi rimandano alla home.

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

## Autori e materiali

Nicolò Varisco e Manuel Greco, classe 5Bi. [Crediti e licenze](CREDITS.md)
