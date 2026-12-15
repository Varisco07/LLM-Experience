# Dentro un LLM · Regia e storyboard

## Tre riferimenti osservati

Tempi approssimativi dei video del portatile. I filmati mostrano le interazioni dall’esterno. Il codice dei siti e le curve di movimento originali non sono visibili.

- Nel primo video, tra 0 e 3 secondi, l’oggetto sul piano scuro si apre in verticale. I singoli ingredienti conservano la posizione relativa e si leggono su fondo chiaro. Intorno ai 4 secondi la scena diventa una composizione completa, poi compare un titolo molto grande. Nel viaggio, l’oggetto sospeso sul lago si apre in sette fasi numerate. Le linee seguono i pezzi anche durante la rotazione. Scegliendo una fase si sposta lo strato e cambia il testo. Proseguendo, i piani tornano insieme e si passa a un dettaglio del circuito su una pagina chiara.
- Nel secondo video, tra 0 e 6 secondi, le montagne emergono da una foschia chiara. Tra 7 e 12 secondi l’inquadratura passa a un’imbarcazione e alla Terra. La luce diventa scura e poi ritorna tra gli alberi verso il secondo 15. Il viaggio alterna acqua, roccia, silicio, infrastrutture, città e bosco. Il campo si restringe sul paesaggio all’ingresso e sul corridoio dei server quando si parla del contesto.
- Nel terzo video, nei primi 8 secondi si passa dalla città all’interno di un appartamento, con le parole in basso a sinistra. Fra 9 e 17 secondi i dettagli architettonici si alternano a pagine tipografiche, con caratteri di grande formato e accenti corsivi. Nel viaggio la camera avanza verso il centro dei server e della città. Nei due passaggi, il titolo esce mentre entra il laboratorio. «Token» e «Affidabilità» lasciano luce attorno al testo, con una fotografia disassata sul lato della prova.

Nessun fotogramma dei riferimenti è incorporato nel sito. I luoghi sono illustrazioni generate, le superfici del modello sono disegnate nel browser. Le sette fasi rappresentano un percorso concettuale durante l’inferenza. Non corrispondono al numero di strati fisici di un processore o di blocchi di una rete. L’attenzione opera all’interno dei blocchi.

## Movimento e accessibilità

La domanda iniziale riguarda la prossima parola. Il testo «Il cielo è» diventa una sequenza, una serie di vettori e una scelta tra continuazioni. La seconda parte segue gli effetti della risposta su memoria, verifica e decisioni. La pagina usa lo scorrimento normale. Tornare indietro inverte la trasformazione. Il modello si orienta anche con il puntatore. Sul telefono si sposta sopra il titolo e le sette fasi restano disponibili come pulsanti.

| Atto | Entrata, composizione e uscita | Prova |
|---|---|---|
| 00 Origine | Lago all’alba, oggetto sospeso, avvicinamento | Inizia il viaggio |
| 01 Dentro il modello | Il paesaggio si oscura, il solido si apre e si ricompone | Sette fasi di inferenza |
| 02 Linguaggio | Dettaglio del circuito su carta chiara | Frammenti selezionabili |
| 03 Significato | Dalla scala dei circuiti alla vista aerea | Mappa di vettori con zoom |
| 04 Relazioni | Restano i collegamenti, diagramma a sinistra | Pesi di attenzione |
| 05 Generazione | Pagina chiara con barre proporzionali | Softmax e temperatura |
| 06 Memoria | La camera avanza nel corridoio, la didascalia esce | Coda di quattro messaggi |
| 07 Apprendimento | Sala server laterale, grafico in primo piano | Aggiornamento di un parametro |
| 08 Affidabilità | Spazio illuminato, confronti a destra | Affermazioni con fonti |
| 09 Cittadinanza | Dall’edificio al paesaggio urbano, titolo in basso | Responsabilità in quattro ambiti |
| 10 Scelte | Il bosco sostituisce le luci urbane, chiusura sul dibattito | Tre scenari scolastici |

In proiezione si procede su comando, con un atto alla volta. In lettura le spiegazioni sono espanse. La soluzione statica usa due immagini locali del modello e i controlli di fase. Senza JavaScript restano le domande, le spiegazioni apribili e i collegamenti. Le figure non comunicano dati indispensabili in modo esclusivamente visivo.

## Schede degli atti e alternative testuali

### 01 esplora · Dentro il modello
Come nasce una risposta? Segui una frase attraverso un modello linguistico. A ogni passaggio cambia la forma dell’informazione. Seleziona una fase del percorso. Alternativa lineare — Durante l’inferenza il modello usa i parametri appresi per calcolare una continuazione. Ripete il calcolo includendo ogni nuovo token, fino a un criterio di arresto. Eventuali ricerche in archivi richiedono strumenti aggiuntivi.

### 02 token · Linguaggio
Le parole si dividono. Per leggere «incredibile», un modello potrebbe incontrare prima «in» e poi altri frammenti. Il vocabolario determina i confini. Scrivi una frase e scegli un frammento per ritrovarlo nel testo. Alternativa lineare — Un tokenizer associa ogni frammento a un identificatore. Spazi e accenti possono cambiare la sequenza. Qui dividiamo le parole in gruppi di massimo quattro caratteri e contiamo anche gli spazi, indicati con un punto centrale.

### 03 vettori · Significato
Quanto dista un gatto da un cane? Un embedding rappresenta un token con una lista di numeri. Contesti d’uso simili possono avvicinare due rappresentazioni. Scegli un punto e confronta i suoi vicini. Alternativa lineare — I vettori reali hanno molte dimensioni. Possiamo confrontarne la direzione con la similarità coseno. Nella mappa le posizioni sono disegnate a mano in due dimensioni. Cane e gatto condividono contesti domestici, treno e bus quelli di viaggio.

### 04 attenzione · Relazioni
A chi si riferisce «lei»? In «Ada legge perché lei ama i libri», il pronome richiama Ada. L’attention combina informazioni dei token disponibili con pesi diversi. Seleziona una parola per vedere i legami illustrativi. Alternativa lineare — In un Transformer causale ogni posizione può usare se stessa e le precedenti. Più teste, in più strati, confrontano query e chiavi per pesare i valori. I collegamenti disegnati sono esempi inventati e non spiegano da soli la decisione del modello.

### 05 previsione · Generazione
E dopo, quale parola? Il modello assegna un punteggio a ogni possibile continuazione. Una temperatura bassa concentra la probabilità sulle opzioni favorite. Varia la temperatura, poi componi la frase scegliendo una parola alla volta. Alternativa lineare — Applichiamo softmax ai punteggi sintetici divisi per la temperatura. Con valori più alti il divario si riduce. Scegliendo una parola aggiorni il contesto. Una sequenza probabile può essere falsa. L’accuratezza si misura confrontando le risposte con riferimenti verificati.

### 06 contesto · Memoria
Che cosa resta in vista? La finestra di contesto limita quanti token sono disponibili insieme. Una conversazione lunga può superare questo spazio. Aggiungi messaggi fino a superare i quattro posti. Alternativa lineare — Qui, dopo quattro messaggi, esce il più vecchio. Sistemi reali possono troncare, riassumere o rifiutare input. I parametri appresi rimangono separati dalla chat. Una memoria esterna può recuperare informazioni e reinserirle nel contesto.

### 07 training · Apprendimento
Che cosa cambia quando si impara? Durante l’addestramento, uno scarto tra previsione e obiettivo guida la modifica dei parametri. Generare una risposta di norma li lascia invariati. Aggiorna il peso e confronta l’errore sul dato di prova. Alternativa lineare — Usiamo due coppie pulite. Per x = 1 il valore atteso è 2. Il modello prevede w × x. L’errore quadratico è (w − 2)². Sottraiamo un quarto del gradiente 2(w − 2) a w. Verifichiamo poi su x = 3, con obiettivo 6. Un LLM usa molti parametri e tipicamente una perdita di entropia incrociata.

### 08 verifica · Affidabilità
Ti fidi di questa fonte? Una citazione può avere autori, titolo e data plausibili anche quando il documento non esiste. Come la controlleresti? Indaga queste risposte sul Transformer. Una è inventata per la prova. Alternativa lineare — Apri la pubblicazione, confronta titolo, autori e anno, poi cerca la frase che sostiene la tesi. Un riferimento autentico può essere usato fuori contesto. Se manca un riscontro, segnala il dubbio prima di condividere.

### 09 persone · Cittadinanza
Chi prende la decisione? Delegare una mansione cambia il lavoro di chi verifica il risultato. Una decisione che riguarda diritti richiede responsabilità e possibilità di contestazione. Scegli un ambito e individua chi deve intervenire. Alternativa lineare — Dati storici possono riprodurre discriminazioni. Prima di usare un sistema, confronta gli errori tra gruppi, limita i dati personali e identifica chi può correggere la decisione. L’AI Act europeo distingue gli obblighi in base all’uso e al rischio. Consulta il testo ufficiale nelle fonti per le scadenze.

### 10 futuro · Scelte
Che cosa saprai rifare da solo? Prima prova, poi confronta il tuo ragionamento con il suggerimento di un chatbot. Infine cambia problema e ricomincia senza aiuti. Esplora tre futuri possibili per una scuola. Alternativa lineare — Per la classe 5Bi il valore dell’IA si vede in ciò che sappiamo fare dopo averla usata. Chi decide l’accesso agli strumenti, il consumo di risorse e i criteri di valutazione? Di fronte a una consegna diversa, sapresti ancora motivare la tua scelta?
