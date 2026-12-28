# Tempora, versione per iPhone e iPad

Questa cartella contiene la versione di Tempora da pubblicare con GitHub Pages, così da poterla aggiungere alla schermata Home di iPhone e iPad.

## Contenuto

- `index.html`: la pagina dell'app, copiata dall'artifact "Tempora, storia in cinque minuti" a ogni nuova versione.
- `manifest.webmanifest`: nome, icone e modalità a schermo intero.
- `sw.js`: uso senza connessione. La pagina si prende dalla rete quando c'è e dalla copia salvata quando non c'è.
- `icons/`: icone da 180, 192 e 512 pixel (provvisorie).
- `.nojekyll`: dice a GitHub Pages di pubblicare i file così come sono.

## Pubblicare la prima volta

1. Creare su github.com un repository vuoto (per esempio `tempora`), senza README.
2. Caricare il contenuto di questa cartella nel ramo `main`.
3. Nel repository: Settings → Pages → Source "Deploy from a branch", ramo `main`, cartella `/ (root)`.
4. Dopo un paio di minuti l'app risponde a `https://<utente>.github.io/tempora/`.

## Installare su iPhone o iPad

1. Aprire l'indirizzo in Safari.
2. Toccare Condividi → "Aggiungi alla schermata Home".
3. Aprirla dall'icona: parte a schermo intero.

## Limiti da conoscere

- Punti, serie e lezioni fatte restano nel dispositivo: non passano da iPhone a iPad né dall'artifact a questa versione.
- La voce è quella del dispositivo, non quella di claude.ai, e parte solo dopo un tocco.
- Con un account GitHub gratuito il repository deve essere pubblico e l'indirizzo è raggiungibile da chiunque lo conosca.

## Aggiornare

A ogni nuova versione dell'artifact si sostituisce `index.html` e si carica la modifica. Se cambiano icone o manifest, aumentare il numero in `CACHE` dentro `sw.js` (da `tempora-v1` a `tempora-v2`).
