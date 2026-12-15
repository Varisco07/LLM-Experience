# Guida al codice

**LLM ed Educazione Civica** è un sito statico. Il browser legge direttamente i file HTML, CSS e JavaScript. Le pagine sono navigabili con i collegamenti, mentre le schede si aprono con un elemento HTML nativo.

## Albero del progetto

Le immagini e i font sono raggruppati per formato. I file dei capitoli sono elencati singolarmente per ritrovarli anche quando il titolo della pagina è diverso dal nome del file.

```text
LLM-Ed_Civica/
├── index.html                   Home e indice dei percorsi
├── 404.html                     Pagina per indirizzi inesistenti
├── README.md                    Avvio e panoramica
├── GUIDA-CODICE.md              Questo documento
├── CREDITS.md                   Attribuzioni
├── .nojekyll
├── .github/
│   └── workflows/
│       ├── check.yml            Controlli automatici
│       └── pages.yml            Preparazione e pubblicazione
├── pages/
│   ├── fondamenti.html
│   ├── llm.html
│   ├── uomo-macchina.html
│   ├── agi-asi.html
│   ├── infrastrutture.html
│   ├── lavoro.html
│   ├── economia.html
│   ├── societa.html
│   ├── etica.html
│   ├── ai-safety.html
│   ├── coscienza.html
│   ├── umanita.html
│   ├── futuro.html
│   ├── competenze.html
│   ├── fonti.html
│   └── conclusioni.html
├── assets/
│   ├── css/
│   │   ├── fonts.css
│   │   ├── site.css
│   │   ├── strumenti.css
│   │   └── atlante.css
│   ├── js/
│   │   ├── indice.js            Testi di capitoli e glossario
│   │   └── strumenti.js         Funzioni condivise
│   ├── fonts/                   Font WOFF2 e licenze OFL
│   ├── images/                  Illustrazioni SVG e WebP
│   │   └── chiaro/              Varianti per il tema chiaro
│   └── presentazione.pdf
```

## Dall’indice alle slide e al glossario

```text
assets/js/indice.js (dati statici)
        │
assets/js/strumenti.js
 ├── presentazione nel browser
 ├── glossario
 └── ripresa della lettura
```

`assets/js/indice.js` è un file di dati statico: definisce l’oggetto `atlante` con `capitoli` (numero, titolo, sintesi, pagina, immagine, domanda) e `termini` (le voci del glossario di `fonti.html`). Non viene più generato da uno script: se modifichi il titolo, la sintesi o la domanda aperta di un capitolo, aggiorna a mano la voce corrispondente.

Il browser esegue gli script con `defer` dopo aver letto l’HTML e nell’ordine in cui compaiono. `indice.js` deve precedere [strumenti.js](assets/js/strumenti.js), che legge `atlante`. La presentazione usa le sintesi e le domande aperte. Il PDF è indipendente da questo processo.

### Perché “etica” corrisponde anche a “Etica”

```js
const normalizza = testo => testo.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
```

`NFD` separa le lettere dai segni diacritici. La sostituzione elimina i segni combinanti e `toLowerCase()` uniforma le maiuscole. Il glossario confronta le forme normalizzate dei termini e del testo dei paragrafi, così le sottolineature compaiono anche con accenti o maiuscole diverse.

## Dove si trova il codice

| File o cartella | A cosa serve |
| --- | --- |
| `index.html` | Presentazione del progetto, introduzione e indice dei percorsi |
| `pages/llm.html` | Capitolo sui modelli linguistici, dai token alla risposta |
| `pages/lavoro.html` e `pages/futuro.html` | Schede sulle professioni e scenari futuri |
| `pages/fonti.html` | Bibliografia, glossario e collegamenti alle fonti |
| `assets/css/site.css` | Colori, spaziatura, impaginazione e adattamento agli schermi piccoli |
| `assets/css/fonts.css` | Caricamento dei font locali |
| `assets/images/` | Illustrazioni e icona del sito |
| `assets/css/strumenti.css` | Tema chiaro, finestre, grafici e animazioni |
| `assets/css/atlante.css` | Navigazione, copertina e capitoli |
| `assets/js/strumenti.js` | Navigazione interattiva, presentazione, grafici e glossario |
| `404.html` | Pagina mostrata se un indirizzo è errato |
| `.github/workflows/` | Controlli automatici e pubblicazione con GitHub Actions |

## Come si collegano le pagine

In `index.html`, questo collegamento porta al capitolo dedicato agli LLM.

```html
<a href="pages/llm.html">Come scrive un chatbot?</a>
```

Dall’interno del capitolo, `../` sale di una cartella. Il simbolo `#` indica una sezione all’interno del file di destinazione.

```html
<a href="../index.html#esplora">Indice</a>
```

I percorsi relativi funzionano anche quando GitHub Pages pubblica il sito sotto un indirizzo che contiene il nome del repository.

## Come funzionano le schede

In `pages/futuro.html`, ogni anno è racchiuso in un elemento `details`. Il browser mostra il testo di `summary` e apre la scheda quando lo si seleziona. Dalla tastiera si raggiunge il titolo con **Tab** e si apre con **Invio**.

```html
<details class="deep">
  <summary>2030 · Scuola</summary>
  <h3>Scenario A</h3>
  <p>Un tutor digitale propone esercizi diversi in base agli errori di ogni studente. Il docente controlla i progressi.</p>
</details>
```

## Come funziona lo stile

Le variabili CSS definite in `:root` raccolgono i valori condivisi. Per esempio, `var(--altezza-intestazione)` permette di calcolare lo spazio da lasciare sopra i titoli quando si segue un link interno.

Le classi CSS permettono di riutilizzare uno stile su più pagine. Per esempio, `.footer-credit` rende riconoscibile la riga dei crediti. I nomi sono nel footer dei file HTML e lo stile è in `assets/css/site.css`.

```html
<span class="footer-credit">Varisco Nicolò e Greco Manuel 5Bi</span>
```

Le regole `@media` cambiano l’impaginazione in base alla larghezza dello schermo. Su uno schermo stretto, le schede della homepage passano a una colonna.

```css
@media (max-width: 540px) {
  .universe-grid { grid-template-columns: 1fr; }
}
```

Le illustrazioni informative hanno un testo alternativo. Gli elementi `nav`, `main` e `footer` rendono riconoscibili le parti della pagina, anche con un lettore di schermo.

## Per fare una modifica

1. Crea un branch `feature/` partendo da `main`.
2. Modifica il capitolo in `pages/` oppure `index.html` se riguarda la homepage.
3. Se cambi titolo, sintesi o domanda aperta di un capitolo, aggiorna la voce corrispondente in `assets/js/indice.js`. Controlla che testi e collegamenti siano leggibili anche da smartphone.
4. Fai il commit e apri una pull request verso `main`.
5. Quando la versione è pronta, unisci la pull request dopo aver verificato i controlli.

GitHub Actions controlla la struttura e i collegamenti locali. Su `main` può pubblicare la versione che supera i controlli quando GitHub Pages è attivo. Consulta il [README](README.md) per i dettagli.
