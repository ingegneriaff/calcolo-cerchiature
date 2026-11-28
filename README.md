# Calcolo Parcella Cerchiature — v3.0

Applicativo client-side in HTML, CSS e JavaScript per la stima economica delle prestazioni professionali strutturali relative a interventi di cerchiatura. Compatibile con GitHub Pages e hosting statici.

## Pubblicazione

Caricare `index.html`, `README.md` e la cartella `assets/` nella root del repository. Per GitHub Pages: `Settings > Pages > Deploy from a branch > main > /(root)`.

## Formula economica

Compenso base: **900 €**.

`P = 900 × ((Ks + Kl) / 2) × Kh × Km × Kc`

- **Ks – spessore muratura:** fino a 30 cm = 1,00; 31–45 = 1,10; 46–60 = 1,20; oltre 60 = 1,35.
- **Kl – larghezza vano:** fino a 100 cm = 1,00; 101–130 = 1,15; 131–160 = 1,30; 161–200 = 1,50; 201–250 = 1,75; oltre 250 = 2,00.
- **Kh – altezza vano:** fino a 220 cm = 1,00; oltre 220 e fino a 250 = 1,10; oltre 250 = 1,20.
- **Km – materiale:** acciaio = 1,00; cemento armato = 1,20.

## Complessità automatica Kc

Il coefficiente non è selezionato manualmente: viene determinato dalla somma dei punti assegnati a sei fattori. Tutti i sei campi devono essere compilati per ciascuna cerchiatura.

- **Muratura:** mattoni regolari = 0; muratura mista = 1; pietrame = 2.
- **Edificio:** abitazione indipendente = 0; plurifamiliare = 1; condominio = 2.
- **Piano:** dal terzo piano in su = 0; primo o secondo piano = 1; piano terra/rialzato = 2; seminterrato/interrato = 2.
- **Vincolo:** non vincolato = 0; vincolato = 2.
- **Accessibilità:** agevole = 0; limitata = 1; particolarmente difficoltosa = 2.
- **Interferenze con finiture e impianti:** nessuna significativa = 0; limitate = 1; rilevanti = 2.

Conversione del punteggio totale (0–12): 0–3 punti = ordinaria, Kc 1,00; 4–7 = media, Kc 1,20; 8–12 = elevata, Kc 1,40.

## Cerchiature multiple e arrotondamento

Dalla terza cerchiatura si applica uno sconto del 10% alla singola cerchiatura. Ogni compenso individuale, dopo l'eventuale sconto, è arrotondato ai 10 € più vicini. Il totale è la somma degli importi arrotondati. Non è previsto un compenso minimo assoluto.

## Ripartizione del compenso

- Sopralluogo: 8% del totale, con minimo 120 € e massimo 150 €.
- Direzione lavori strutturale: 20% del totale.
- Progettazione, calcoli, elaborati grafici e deposito sismico: quota residua.

Il campo aspettativa del professionista è obbligatorio e deve essere maggiore di zero. Il valore viene confrontato con la stima parametrica.

## Prestazioni considerate

Il perimetro è strutturale: sopralluogo, progettazione e calcolo strutturale, verifiche, elaborati grafici strutturali, deposito sismico e direzione lavori strutturale. Sono escluse le prove in sito e le prove sui materiali da costruzione. Importi al netto di contributo previdenziale e IVA.

## Esportazione Word

Il riepilogo Word riporta il dettaglio delle cerchiature, la classe e il punteggio di complessità, i coefficienti economici e la ripartizione delle prestazioni. Non include la nota metodologica, l'aspettativa professionista o lo scostamento.
