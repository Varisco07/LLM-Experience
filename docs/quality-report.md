# Verifica locale della revisione cinematografica

Base Git 396727c. La prima revisione è 46386c8. Il ramo di lavoro è intelligence-journey. All’audit iniziale il checkout era pulito. Il documento disponibile è Document 21.pdf. Il PDF separato del docente «github pages workflow(1).pdf» non era allegato. La verifica della configurazione si basa sullo YAML trascritto nel documento disponibile. Nessun push su main e nessun deploy.

## Matrice finale

| Requisito | Implementazione | File | Metodo | Risultato | Limiti |
|---|---|---|---|---|---|
| Conservare i contenuti | Atlante e 16 capitoli, rimandi dal viaggio | atlante.html, pages, docs/content-map.md | confronto Git, apertura di ogni pagina, controllo link | Verificato | Le date di consultazione sono quelle riportate dagli autori |
| Usare i tre riferimenti | Modello scomponibile, camera, paesaggi e tipografia | docs/storyboard.md, assets/images/viaggio, assets/css/viaggio.css | campionamento dei tre filmati e confronto con schermate a diverse altezze di scroll | Verificato | Reinterpretazione grafica originale |
| Esplorare le fasi | Sette piani disegnati e selezionabili | assets/js/modello.js, assets/js/viaggio.js | clic in sette posizioni su Canvas a 1366×768 e controllo della fase selezionata da 0 a 6 | Verificato | Rappresentazione concettuale, proiezione ortografica |
| Dieci esperimenti | Inferenza, token, vettori, attenzione, softmax, memoria, apprendimento, verifica, persone e scenari | index.html, assets/js/lab.js | clic e ripristino in ciascun laboratorio, stringa vuota e lunga, predizione, aggiornamento del peso e coda | Verificato | Esempi locali, nessuna inferenza reale |
| Navigazione | Hash, indice, frecce e modalità | assets/js/viaggio.js | HTTP sotto /llm/, ricaricamento, Indietro, tocco simulato, ingresso con CTA | Verificato | Chromium |
| Proiezione e regia | Schermo intero, spazio, Esc, protezione del campo, regia | assets/js/viaggio.js | atto 2 → 3 → 2 e comando remoto 8 → 9 | Implementato ma non completamente verificato | Due finestre nello stesso browser, nessuna LIM fisica |
| Accessibilità | Alternative testuali e grafiche, focus, pausa | index.html, assets/css/viaggio.css, assets/images/viaggio/model-*.webp | moto ridotto, storage negato, Canvas assente, JavaScript disattivato, tastiera | Implementato ma non completamente verificato | Nessun audit con lettore di schermo |
| Responsive | Impaginazione adattiva | assets/css/viaggio.css, assets/css/atlante.css | 320×640, 390×844, 768×1024, 844×390, 1366×768, 1920×1080 e 2560×1440 | Verificato | Misure simulate, alcuni laboratori richiedono scroll sugli schermi piccoli |
| Vincoli tecnici | HTML, CSS, JS, immagini e font locali | index.html, pages, assets | verifica sintassi Node, richieste browser, test dei percorsi del workflow | Verificato | Link bibliografici esterni richiedono rete |
| Configurazione Pages | Push main, artifact della radice, azioni 4/3/4 | .github/workflows/pages.yml, check.yml | confronto con la traccia e prova locale del blocco di verifica | Implementato ma non completamente verificato | Impostazioni remote, Actions e URL di produzione non verificati |
| PDF del docente | Workflow trascritto nel brief | .github/workflows/pages.yml | confronto del file con Document 21.pdf | Parzialmente implementato | Manca il PDF separato per il riscontro integrale |

## Revisione interna

Autovalutazione tecnica ed editoriale. I voti su dieci esprimono un giudizio sul risultato. Le misure sono indicate separatamente.

- **Direzione artistica 9, originalità 8, impatto della homepage 9.** Criticità alta nella prima revisione, che usava un nodo astratto e uno sfondo uniforme. Il lago e il processore a superfici incise ora introducono direttamente le fasi che si vedono nel primo atto. Le immagini secondarie hanno meno dettaglio della copertina.
- **UI 8, UX 8, tipografia 8, composizione 8.** Criticità media nei primi screenshot. La testata a 320 pixel arrivava al bordo. Ora il controllo Indice termina a 303 pixel. Titolo e prova cambiano posizione tra gli atti. Il percorso esteso mantiene gli schemi originali.
- **Storytelling 8, immersività 8, motion design 8.** Criticità alta nella transizione su telefono. Il modello si sovrapponeva al titolo. La destinazione sopra il testo e la dissolvenza anticipata lo separano dalla lettura. I passaggi ambientali sono panoramiche e ingrandimenti di fotografie illustrative. La geometria del modello è calcolata in 3D.
- **Interattività 9, qualità delle simulazioni 8, correttezza scientifica 8.** Criticità alta nella selezione degli strati. Lo scarto frazionato del bordo della scena impediva il clic. Introdotta una tolleranza e verificati tutti i piani. Per il primo aggiornamento del peso si ottengono peso 1, errore 1 e previsione 3 su dato di prova con obiettivo 6. Embedding e attenzione usano esempi inventati e dichiarati.
- **Educazione civica 8, completezza 8.** Rischio medio di separare il tema tecnico dai suoi effetti sociali. I casi coinvolgono privacy, accesso, contestazione delle decisioni, responsabilità e lavoro. Il dibattito conduce alla tesi originale degli autori. Non sono state riconvalidate singolarmente le fonti esterne o le scadenze normative.
- **Presentazione 9, responsive 8, accessibilità 8.** Criticità alta per la proiezione. Due scene occupavano 801 e 786 pixel su uno schermo alto 768. Dopo la correzione, le undici scene misurano 768 pixel ciascuna nello stato iniziale a 1366×768. Le spiegazioni estese restano scorrevoli. Manca una prova sul proiettore fisico.
- **Prestazioni 8, stabilità 8.** Criticità media per il disegno su schermi grandi. Risoluzione limitata per profilo, arresto del ciclo fuori scena, immagini differite, circa 21 KiB gzip aggregati per HTML, CSS principale e i tre script del viaggio. Copertina WebP di circa 216 KiB. Nessun errore JavaScript non gestito o risorsa locale fallita nei percorsi eseguiti. Nessuna misura Lighthouse, FPS o Web Vitals. Browser verificato via HTTP, file:// non convalidato. Safari, Firefox ed Edge non verificati.
- **Qualità del codice 8, manutenibilità 8.** Rischio medio di accoppiare disegno e interazioni. Moduli separati per disegno, esperimenti e regia. Il controllo della sintassi include il nuovo script. Le alternative testuali vanno aggiornate con le simulazioni.
- **Rispetto del PDF disponibile 8, vincoli tecnologici 10, compatibilità GitHub Pages 8.** Il workflow pubblica la radice con le versioni richieste. Nessuna libreria esterna o compilazione per usare il sito. Il confronto con il PDF separato e la verifica su Pages rimangono aperti.
- **Qualità complessiva 8.** La prova locale copre tutte le scene e le modalità, incluse le alternative statiche. Per una verifica indipendente sono utili una LIM, un lettore di schermo e Lighthouse sulla pubblicazione.

## File aggiunti e modificati dalla base originale

- Modificato `.github/workflows/check.yml`
- Modificato `.github/workflows/pages.yml`
- Modificato `CREDITS.md`
- Modificato `README.md`
- Modificato `assets/css/atlante.css`
- Aggiunto `assets/css/viaggio.css`
- Aggiunto `assets/images/nodo.svg`
- Aggiunto `assets/images/strati.svg`
- Aggiunto `assets/images/viaggio/0.webp`
- Aggiunto `assets/images/viaggio/1.webp`
- Aggiunto `assets/images/viaggio/2.webp`
- Aggiunto `assets/images/viaggio/3.webp`
- Aggiunto `assets/images/viaggio/4.webp`
- Aggiunto `assets/images/viaggio/5.webp`
- Aggiunto `assets/images/viaggio/lago.webp`
- Aggiunto `assets/images/viaggio/model-0.webp`
- Aggiunto `assets/images/viaggio/model-1.webp`
- Aggiunto `assets/js/lab.js`
- Aggiunto `assets/js/modello.js`
- Aggiunto `assets/js/viaggio.js`
- Aggiunto `atlante.html`
- Aggiunto `docs/content-map.md`
- Aggiunto `docs/quality-report.md`
- Aggiunto `docs/storyboard.md`
- Modificato `index.html`
- Modificato `pages/agi-asi.html`
- Modificato `pages/ai-safety.html`
- Modificato `pages/competenze.html`
- Modificato `pages/conclusioni.html`
- Modificato `pages/coscienza.html`
- Modificato `pages/economia.html`
- Modificato `pages/etica.html`
- Modificato `pages/fondamenti.html`
- Modificato `pages/fonti.html`
- Modificato `pages/futuro.html`
- Modificato `pages/infrastrutture.html`
- Modificato `pages/lavoro.html`
- Modificato `pages/llm.html`
- Modificato `pages/societa.html`
- Modificato `pages/umanita.html`
- Modificato `pages/uomo-macchina.html`
