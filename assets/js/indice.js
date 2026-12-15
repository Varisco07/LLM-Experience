// Dati di capitoli e glossario (file statico)
const atlante = {
  "capitoli": [
    {
      "numero": 2,
      "titolo": "Come impara l’IA?",
      "sintesi": "L’intelligenza artificiale comprende sistemi capaci di riconoscere schemi, fare previsioni o generare contenuti. Nell’apprendimento automatico il computer modifica un modello matematico usando i dati. Che cosa cambia, concretamente, quando impara?",
      "pagina": "pages/fondamenti.html",
      "immagine": "assets/images/neural.svg",
      "domanda": "Perché misurare gli errori sui dati di addestramento non basta per capire se una rete ha imparato?"
    },
    {
      "numero": 3,
      "titolo": "Come scrive un chatbot?",
      "sintesi": "Un grande modello linguistico (LLM) calcola quali pezzi di testo potrebbero seguire quelli già letti. A ogni passaggio usa la domanda e la parte di risposta già prodotta per stimare le probabilità del prossimo token.",
      "pagina": "pages/llm.html",
      "immagine": "assets/images/transformer.svg",
      "domanda": "Un chatbot ti consiglia un libro per la tesina. Come controlli che esista davvero?"
    },
    {
      "numero": 4,
      "titolo": "Chi trova l’errore?",
      "sintesi": "Generare una soluzione e verificarla sono due operazioni diverse. Il modello propone una risposta in base al contesto. Per stabilire se è corretta serve un criterio indipendente, definito prima di vedere il risultato.",
      "pagina": "pages/uomo-macchina.html",
      "immagine": "assets/images/mind.svg",
      "domanda": "Cosa cambieresti nella consegna per capire se la soluzione funziona anche in un caso nuovo?"
    },
    {
      "numero": 5,
      "titolo": "L’IA saprà fare tutto?",
      "sintesi": "La generalità di un sistema dipende dalla sua capacità di trasferire conoscenze a problemi nuovi. La superintelligenza riguarda anche il livello delle prestazioni rispetto alle capacità umane. Le due ipotesi richiedono criteri di valutazione diversi.",
      "pagina": "pages/agi-asi.html",
      "immagine": "assets/images/robot.svg",
      "domanda": "Se un’IA propone un esperimento, chi dovrebbe decidere se farlo partire?"
    },
    {
      "numero": 6,
      "titolo": "Dove gira un chatbot?",
      "sintesi": "Per generare testo servono memoria per conservare i parametri e processori per eseguire i calcoli. I modelli più grandi spesso distribuiscono il lavoro fra più computer. I più piccoli possono funzionare anche sul dispositivo di chi li usa.",
      "pagina": "pages/infrastrutture.html",
      "immagine": "assets/images/datacenter.svg",
      "domanda": "Se il chatbot gira su un server, perché ci interessa quanta energia consuma?"
    },
    {
      "numero": 7,
      "titolo": "Il futuro del lavoro",
      "sintesi": "Per capire come cambia una professione bisogna distinguere i compiti che l’IA può svolgere, quelli in cui assiste una persona e quelli che richiedono ancora giudizio e responsabilità umana.",
      "pagina": "pages/lavoro.html",
      "immagine": "assets/images/work.svg",
      "domanda": "Se l’IA fa gli esercizi più semplici, come fa un programmatore alle prime armi a fare esperienza?"
    },
    {
      "numero": 8,
      "titolo": "Chi ci guadagna?",
      "sintesi": "La produttività del lavoro misura quanta produzione si ottiene per ora lavorata. Quando l’IA riduce il tempo necessario per un’attività, il beneficio economico dipende dai costi aggiuntivi e da come viene distribuito il risparmio.",
      "pagina": "pages/economia.html",
      "immagine": "assets/images/city.svg",
      "domanda": "Tu preferiresti uno stipendio più alto o uscire prima dal lavoro a parità di paga?"
    },
    {
      "numero": 9,
      "titolo": "Chi decide per noi?",
      "sintesi": "Le decisioni automatizzate dipendono da chi sceglie i dati, l’obiettivo e la soglia per intervenire. Per valutarne l’equità occorre sapere come si arriva alla decisione e chi può correggerla.",
      "pagina": "pages/societa.html",
      "immagine": "assets/images/city.svg",
      "domanda": "Cosa vorresti sapere se un programma scartasse il tuo curriculum?"
    },
    {
      "numero": 10,
      "titolo": "Etica",
      "sintesi": "L’etica dell’IA studia come le scelte di chi progetta e usa un sistema incidono sulle altre persone. Un primo problema è la distanza tra chi raccoglie i dati e chi subisce le conseguenze delle previsioni.",
      "pagina": "pages/etica.html",
      "immagine": "assets/images/shield.svg",
      "domanda": "Se un governo usa un’IA riservata per prendere decisioni su di noi, chi dovrebbe controllarla?"
    },
    {
      "numero": 11,
      "titolo": "Come evitiamo gli errori?",
      "sintesi": "La sicurezza di un sistema di IA dipende dai suoi possibili errori, dalle conseguenze e dalla possibilità di intervenire. Per valutarla bisogna capire quali azioni il sistema è autorizzato a compiere.",
      "pagina": "pages/ai-safety.html",
      "immagine": "assets/images/shield.svg",
      "domanda": "Quale controllo metteresti prima del pulsante “Invia”?"
    },
    {
      "numero": 12,
      "titolo": "Una macchina può essere cosciente?",
      "sintesi": "La coscienza, nel senso discusso qui, è l’esperienza soggettiva di percepire o provare qualcosa. Possiamo osservare il comportamento di un sistema e analizzarne i calcoli. Resta aperto il problema di come collegare queste osservazioni a un’esperienza interiore.",
      "pagina": "pages/coscienza.html",
      "immagine": "assets/images/mind.svg",
      "domanda": "Che prova ti convincerebbe che una macchina può provare emozioni?"
    },
    {
      "numero": 13,
      "titolo": "Perché farlo noi?",
      "sintesi": "Quando deleghiamo un compito all’IA cambiano sia il risultato sia le occasioni che abbiamo per imparare. La scelta dipende dalla capacità che vogliamo sviluppare e dalle decisioni di cui vogliamo restare responsabili.",
      "pagina": "pages/umanita.html",
      "immagine": "assets/images/human.svg",
      "domanda": "Che cosa continueresti a fare anche se l’IA riuscisse a farlo meglio?"
    },
    {
      "numero": 14,
      "titolo": "Scenari futuri",
      "sintesi": "Gli effetti futuri dell’IA dipendono dalle capacità tecniche, dai costi di accesso e dalle regole che ne governano l’uso. Confrontare scenari diversi permette di capire quali decisioni possono cambiare il risultato.",
      "pagina": "pages/futuro.html",
      "immagine": "assets/images/city.svg",
      "domanda": "Quale di questi cambiamenti ti sembra più probabile, e perché?"
    },
    {
      "numero": 15,
      "titolo": "Prepararsi al futuro",
      "sintesi": "Lavorare con l’IA richiede conoscenze della materia, capacità di formulare un problema e strumenti per verificare la soluzione. Queste competenze permettono di riconoscere anche errori che il sistema presenta con sicurezza.",
      "pagina": "pages/competenze.html",
      "immagine": "assets/images/robot.svg",
      "domanda": "Quale progetto porteresti al tuo primo colloquio?"
    },
    {
      "numero": 16,
      "titolo": "Biblioteca",
      "sintesi": "Una fonte è utile quando permette di ricostruire come si è arrivati a un’affermazione. Per valutarla occorre distinguere i dati raccolti, il metodo usato per interpretarli e i limiti delle conclusioni.",
      "pagina": "pages/fonti.html",
      "immagine": "assets/images/transformer.svg",
      "domanda": "Un dato sul lavoro negli Stati Uniti vale anche per l’Italia?"
    },
    {
      "numero": 17,
      "titolo": "Conclusioni e dibattito",
      "sintesi": "I modelli linguistici generano testo stimando le probabilità dei token. La qualità della risposta dipende dal contesto e dai dati di addestramento. Chi la usa deve stabilire quali verifiche servono in base alle conseguenze di un errore.",
      "pagina": "pages/conclusioni.html",
      "immagine": "assets/images/human.svg",
      "domanda": "Se domani il prof ti chiedesse di rifare lo stesso esercizio senza IA, da dove partiresti?"
    }
  ],
  "termini": {
    "AGI": "IA capace di affrontare molti compiti diversi. Non esiste un unico test per stabilire quando si raggiunge questo livello.",
    "Bias": "Un errore che si ripete e può dare un vantaggio o uno svantaggio allo stesso gruppo di persone.",
    "Deepfake": "Audio, foto o video modificato o creato con l’IA per far sembrare vero qualcosa che non è successo.",
    "Esposizione occupazionale": "Quanto le attività di un lavoro potrebbero cambiare grazie all’IA.",
    "Inferenza": "Fase in cui il modello usa quello che ha imparato per dare una risposta.",
    "Overfitting": "Adattamento eccessivo ai dati di addestramento che riduce la capacità di generalizzare a dati nuovi.",
    "Profilazione": "Un programma usa dati come le tue ricerche per provare a capire cosa fai o cosa ti interessa.",
    "Token": "Un pezzo di testo che il modello elabora, come una parola o parte di una parola.",
    "Attenzione": "Meccanismo che combina le informazioni dei token disponibili dando un peso diverso a ciascuno in base al contesto.",
    "Parametri": "Valori numerici che determinano come il modello trasforma gli ingressi in risultati. Vengono aggiornati durante l’addestramento.",
    "Perdita": "Numero che misura quanto la previsione si discosta dal risultato desiderato secondo il criterio scelto.",
    "Retropropagazione": "Calcolo che risale gli strati della rete per stabilire come la perdita varia al variare dei parametri.",
    "Temperatura": "Valore che regola quanto le differenze tra i punteggi dei token incidono sulle probabilità di estrazione.",
    "Vettore": "Sequenza ordinata di numeri che rappresenta informazioni usate nei calcoli della rete."
  }
};
