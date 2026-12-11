// Crea un unico file HTML che si apre con un doppio clic, senza server.
// Uso: node gioco/crea-file-unico.mjs [file di uscita]
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const qui = dirname(fileURLToPath(import.meta.url));
const leggi = f => readFileSync(join(qui, f), 'utf8');
const esportati = src => [...src.matchAll(/^export (?:function|const) (\w+)/gm)].map(m => m[1]);
const pulisci = src => src.replace(/^import .*$/gm, '').replace(/^export /gm, '');

const motore = leggi('motore.js');
const js = [
  pulisci(leggi('codice.js')),
  pulisci(leggi('dati.js')),
  pulisci(motore),
  `const M = { ${esportati(motore).join(', ')} };`,
  pulisci(leggi('gioco.js')),
].join('\n');

const html = leggi('index.html')
  .replace('<link rel="stylesheet" href="./gioco.css" />', () => `<style>\n${leggi("gioco.css")}\n</style>`)
  .replace('<script type="module" src="./gioco.js"></script>', () => `<script>\n(() => {\n${js}\n})();\n</script>`)
  .replace('href="../index.html"', 'href="https://github.com/0idee/speedreading"');

const uscita = process.argv[2] || join(qui, 'isola-della-memoria.html');
writeFileSync(uscita, html);
console.log('Creato', uscita);
