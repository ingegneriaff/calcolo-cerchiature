# Calcolo Parcella Cerchiature

Applicativo statico HTML, CSS e JavaScript per una stima parametrica preliminare della parcella relativa a interventi di cerchiatura.

## Avvio
Aprire `index.html` in un browser oppure pubblicare l'intera cartella su GitHub Pages o su un hosting web statico.

## Struttura
- `index.html`: interfaccia
- `assets/style.css`: tema dark fosforescente e layout responsive
- `assets/script.js`: logica di calcolo, riepilogo ed esportazione Word

## Parametri economici
I parametri sono raccolti all'inizio di `assets/script.js` nell'oggetto `CONFIG`. I coefficienti sono provvisori: devono essere verificati e approvati prima di utilizzare lo strumento per formulare offerte professionali.

## Nota
Il risultato è una stima parametrica e non costituisce un preventivo né una determinazione vincolante del compenso professionale. L'applicativo non salva i dati inseriti su server.
