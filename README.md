# AirQino

Proposta di redesign per AirQino, la stazione di monitoraggio della qualità dell'aria di TEA Group. Design e sviluppo di Andrea Galanti. Non è il sito ufficiale del prodotto.

| Cartella | Contenuto | Pagina pronta |
| --- | --- | --- |
| `landing/` | Landing del prodotto, con la stazione in 3D | `landing/dist/index.html` |
| `dashboard/` | Dashboard della rete di stazioni | `dashboard/dist/index.html` |
| `presentazione/` | Sito che presenta landing, dashboard e app | `presentazione/dist/index.html` |

Le pagine pronte si aprono con un doppio clic in un browser recente. Per metterle online basta pubblicare la cartella `dist` corrispondente.

## Modificare e ricostruire

Serve Node.js 20.19 o successivo. Il sito di presentazione contiene landing e dashboard, quindi va ricostruito per ultimo.

```sh
cd landing && npm install && npm run build
cd ../dashboard && npm install && npm run build
cd ../presentazione && npm install && npm run build
```

In `landing/` e `dashboard/`, `npm run dev` apre l'anteprima locale durante le modifiche. `presentazione/app/index.html` è l'anteprima dell'app, già costruita.

## Dati

Le misure, le stazioni e il Comune di "Borgo Arno" che compaiono in dashboard e app sono inventati. L'interno della stazione 3D è illustrativo.

Marchi, loghi e fotografie di AirQino e TEA Group appartengono ai rispettivi proprietari.
