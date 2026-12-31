# AirQino

Proposta di redesign per AirQino, la stazione di monitoraggio della qualità dell'aria di TEA Group. Design e sviluppo di Andrea Galanti. Non è il sito ufficiale del prodotto.

| Cartella | Contenuto | Pagina pronta |
| --- | --- | --- |
| `landing/` | Landing del prodotto, con la stazione in 3D | `landing/dist/index.html` |
| `dashboard/` | Dashboard della rete di stazioni | `dashboard/dist/index.html` |
| `concept/` | Concept di landing per AirQino Turtle, Indoor e Iris, già costruite | `concept/<nome>/index.html` |
| `presentazione/` | Sito che presenta landing, dashboard e app | `presentazione/dist/index.html` |

Le pagine pronte si aprono con un doppio clic in un browser recente. Per metterle online basta pubblicare la cartella `dist` corrispondente.

## Modificare e ricostruire

Serve Node.js 20.19 o successivo. Il sito di presentazione contiene landing e dashboard, quindi va ricostruito per ultimo.

```sh
cd landing && npm install && npm run build
cd ../dashboard && npm install && npm run build
cd ../presentazione && npm install && npm run build
```

In `landing/` e `dashboard/` la build crea due versioni: `dist/`, un file unico da tenere o spedire, e `dist-web/`, a file separati e più veloce da aprire. Online va la seconda, copiata da `presentazione/build.mjs`. Nella dashboard il 3D è un file a parte (`assets/stage.js`), così numeri e grafici compaiono prima.

La dashboard segue le linee guida Apple su Liquid Glass ([Materials](https://developer.apple.com/design/human-interface-guidelines/materials), [Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars)): stile in `dashboard/src/glass.css`, movimento in `dashboard/src/glass.js`.

In `landing/` e `dashboard/`, `npm run dev` apre l'anteprima locale durante le modifiche. L'app è in `app/`; `presentazione/app/index.html` è la vecchia anteprima statica.

## Online

GitHub Pages pubblica il ramo `gh-pages`, che contiene solo `presentazione/dist`:

- presentazione: https://andreagalanti91.github.io/airqino/
- landing: https://andreagalanti91.github.io/airqino/landing/
- dashboard: https://andreagalanti91.github.io/airqino/dashboard/
- concept: https://andreagalanti91.github.io/airqino/turtle/, /indoor/ e /iris/

Per aggiornare le pagine, dopo aver ricostruito e salvato le modifiche su `main`:

```sh
git push origin "$(git subtree split --prefix presentazione/dist main)":refs/heads/gh-pages
```

## Dati

Le misure, le stazioni e il Comune di "Borgo Arno" che compaiono in dashboard e app sono inventati. L'interno della stazione 3D è illustrativo.

Marchi, loghi e fotografie di AirQino e TEA Group appartengono ai rispettivi proprietari.
