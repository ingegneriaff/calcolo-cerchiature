# Calcolo Parcella Cerchiature — v2.1

Applicativo client-side in HTML, CSS e JavaScript per una stima economica orientativa delle prestazioni professionali relative a interventi di cerchiatura. Interfaccia responsive per smartphone, tablet e desktop.

## Pubblicazione

Il progetto è compatibile con GitHub Pages. Caricare `index.html`, `README.md` e la cartella `assets/` nella root del repository, quindi attivare Pages da `Settings > Pages > Deploy from a branch > main > /(root)`.

## Algoritmo v2.1

Compenso base: **700 €**.

Il compenso di ogni cerchiatura è calcolato come:

`P = 700 × ((Ks + Kl) / 2) × Kh × Km × Kc`

- **Ks – spessore muratura:** fino a 30 cm = 1,00; 31–45 = 1,10; 46–60 = 1,20; oltre 60 = 1,35.
- **Kl – larghezza vano:** fino a 100 cm = 1,00; 101–130 = 1,15; 131–160 = 1,30; 161–200 = 1,50; 201–250 = 1,75; oltre 250 = 2,00.
- **Kh – altezza vano:** fino a 220 cm = 1,00; oltre 220 e fino a 250 = 1,10; oltre 250 = 1,20.
- **Km – materiale:** acciaio = 1,00; cemento armato = 1,20.
- **Kc – complessità selezionata manualmente:** ordinaria = 1,00; media = 1,15; elevata = 1,30.
- Dalla terza cerchiatura si applica uno sconto del 10% alla singola cerchiatura.
- Ogni compenso individuale, dopo l'eventuale sconto, è arrotondato ai 10 € più vicini; il totale è la somma degli importi arrotondati.

La superficie del vano non entra direttamente nel calcolo: vengono considerate separatamente larghezza e altezza secondo le soglie sopra indicate.

## Aspettativa minima obbligatoria

Per avviare il calcolo è obbligatorio inserire un'aspettativa minima del professionista maggiore di zero. L'importo viene confrontato con la stima parametrica e lo scostamento viene riportato nel risultato e nel documento Word.

## Ripartizione del compenso complessivo

- Sopralluogo: 8% del totale, con un massimo di 150 €.
- Direzione Lavori: 20% del totale.
- Progettazione, disegni e deposito sismico: quota residua.

La ripartizione viene applicata al totale complessivo dopo gli sconti e gli arrotondamenti delle singole cerchiature.

## Interfaccia

Il layout si adatta a smartphone, tablet e desktop; su schermi molto stretti i campi dimensionali si dispongono in colonna e le tabelle di dettaglio scorrono orizzontalmente.

## Nota

I coefficienti sono criteri economici orientativi definiti per lo strumento e non costituiscono parametri normativi o tariffe professionali ufficiali. La stima non sostituisce la valutazione tecnica e professionale del singolo incarico. Importi al netto di contributo previdenziale e IVA.


Aggiornamento v2.2: la complessità è selezionabile con controlli grafici coerenti con il tema; il coefficiente Kc applicato è visibile per ogni cerchiatura ed è riportato nel riepilogo Word. Il campo aspettativa professionista è obbligatorio e il calcolo viene bloccato se il valore è assente, non valido o pari a zero.


## Aggiornamento 2.3
- Ripartizione grafica e Word: progettazione prima della Direzione Lavori.
- Percentuale di progettazione calcolata dinamicamente sul totale, tenendo conto del tetto massimo del sopralluogo.
- Riepilogo Word semplificato: rimossi intestazione dello studio, aspettativa professionista, scostamento e criterio di calcolo.


## Aggiornamento 2.4
- Esportazione Word ripulita: eliminata anche la nota metodologica/descrittiva sui criteri economici.
- Cache-busting del file JavaScript per evitare il caricamento della vecchia funzione di esportazione da cache.
