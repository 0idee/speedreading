# SpeedRead Trainer

## Adaptive difficulty

L'app ora usa due modelli:

- **Campo Visivo**: stage rigidi (nessuna scelta utente su charset/difficoltà).
- **Lettura veloce** e **Punti di fissità**: adattamento automatico con modello **Glicko-lite** (rating + incertezza).

## Campo Visivo

- Stage 1: numeri `0-9`
- Stage 2: numeri + `A-Z` senza `O`
- Stage 3: numeri + `A-Z` (senza `O`) + `a-z` (senza `o`)
- Stage 4: stage 3 + speciali `. , ; : ! ? - _ ( ) [ ] { } / \ @ # $ % & * + =`

Regole:
- start `L=4`, min `4`, max `14`
- `+1` dopo 3 successi consecutivi
- `-1` dopo errore
- cooldown di 1 tentativo dopo ogni cambio lunghezza
- promozione stage con doppia streak a `L>=10`, buffer `L-2`

## Profili salvati

Lo stato è salvato in `localStorage` sotto `speedread_trainer_v2_state`, nel profilo utente:

- `settings.span.profile` (stage/length/best/rolling)
- `settings.reader.profile` (Glicko-lite + currentParams/best)
- `settings.fixation.profile` (Glicko-lite + currentParams/best)

## Test

```bash
node --test visual-span.test.js adaptive-glicko.test.js elo.test.js
```

## Gestione account

- Puoi eliminare l'utente corrente con **Elimina account**.
- Se stai eliminando l'ultimo account, l'app ti chiede il nome del nuovo utente e ricrea subito un profilo pulito (utile se hai perso credenziali o vuoi ripartire).
- In alternativa, dal tab **Dati** usa **Azzera tutti i dati** per resettare completamente l'app locale.

## L'Isola della Memoria (gioco per ragazzi)

Nella cartella `gioco/` c'è un videogioco per i ragazzi delle medie basato sul corso «Corso di memoria e metodo di studio»: otto isole, una per ogni tappa del corso, più il ripasso del giorno con la scatola di Leitner.

| Isola | Tappa | Cosa si allena |
|---|---|---|
| 1 Leggi, chiudi, ripeti | 1 e 7 | Lettura di un testo, poi domande a memoria; PAM, comprensione e rendimento |
| 2 Immagini vive | 2 | Parole astratte → simboli, nomi difficili → parole-ponte |
| 3 Catene | 3 | Catene di 5, 7 e 10 oggetti da rimettere in ordine |
| 4 Il codice segreto | 4 | Le 10 consonanti: cifra ↔ suono, parola ↔ numero |
| 5 Lo schedario | 5 | Numeri 0–100 e 00–09 ↔ immagini, con bonus ⚡ entro 2 secondi |
| 6 Date di storia | 6 | Date come coppie di immagini dello schedario |
| 7 Caccia alla parola | 7 | Scrematura: trovare una parola tra parole simili |
| 8 Il castello finale | 8 | Domande da tutte le isole, con 3 vite |

- Ogni isola si sblocca con almeno una stella nella precedente (dalla pagina «Per i genitori» si possono sbloccare tutte).
- I numeri e le date giocati entrano nella scatola del ripasso: scomparto 1 ogni giorno, 2 ogni 3 giorni, 3 ogni settimana; una carta sbagliata o lenta torna nell'1.
- In «Il mio schedario» ogni ragazzo può sostituire una parola con una sua, purché rispetti il codice.
- Profili, stelle e scatola restano nel `localStorage` del browser (chiave `isola_memoria_v1`), separati da quelli di SpeedRead Trainer.

Si apre da SpeedRead Trainer (voce «L'Isola della Memoria» nel menu) oppure, senza server, con un doppio clic su `gioco/isola-della-memoria.html`. Quel file si rigenera dopo ogni modifica con:

```bash
node gioco/crea-file-unico.mjs
```

Test della logica del gioco:

```bash
node --test gioco/*.test.js
```
