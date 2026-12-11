// Codice delle 10 consonanti (conversione fonetica del corso Promemoria).
// Conta il suono, non la lettera; vocali e h non contano; le doppie contano una volta.

export const CODICE = [
  { cifra: 0, suoni: 's, z, sc dolce', trucco: 'Zero comincia con la z' },
  { cifra: 1, suoni: 't, d', trucco: 'la t ha una sola asta' },
  { cifra: 2, suoni: 'n, gn', trucco: 'la n ha due gambe' },
  { cifra: 3, suoni: 'm', trucco: 'la m ha tre gambe' },
  { cifra: 4, suoni: 'r', trucco: "la r è l'ultima consonante di quattRo" },
  { cifra: 5, suoni: 'l, gl', trucco: 'L vale 50 nei numeri romani' },
  { cifra: 6, suoni: 'c e g dolci (ci, ce, gi, ge)', trucco: 'la G maiuscola somiglia a un 6' },
  { cifra: 7, suoni: 'c e g dure, k, q', trucco: 'la K si disegna con due 7' },
  { cifra: 8, suoni: 'f, v', trucco: "la f in corsivo ha due anelli come l'8" },
  { cifra: 9, suoni: 'p, b', trucco: 'la p è un 9 allo specchio, la b un 9 capovolto' },
];

const VOCALI = new Set(['a', 'e', 'i', 'o', 'u', 'y']);
const SEMPLICI = { s: '0', z: '0', t: '1', d: '1', n: '2', m: '3', r: '4', l: '5', j: '6', k: '7', q: '7', f: '8', v: '8', w: '8', p: '9', b: '9' };

export function normalizza(parola) {
  return String(parola || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z]/g, '');
}

// Restituisce la stringa di cifre (può iniziare con 0, es. "sole" → "05").
export function parolaInNumero(parola) {
  const w = normalizza(parola);
  let out = '';
  let i = 0;
  while (i < w.length) {
    const c = w[i];
    const next = w[i + 1];
    if (VOCALI.has(c) || c === 'h') { i++; continue; }

    // sc dolce (sce, sci) → 0
    if (c === 's' && next === 'c' && (w[i + 2] === 'e' || w[i + 2] === 'i')) {
      out += '0';
      i += 2;
      continue;
    }
    // gn → 2
    if (c === 'g' && next === 'n') {
      out += '2';
      i += 2;
      while (w[i] === 'n') i++;
      continue;
    }
    // gl + i → 5
    if (c === 'g' && next === 'l' && w[i + 2] === 'i') {
      out += '5';
      i += 2;
      continue;
    }
    if (c === 'c' || c === 'g') {
      let j = i + 1;
      while (w[j] === c) j++; // doppia
      if (w[j] === 'h') { out += '7'; i = j + 1; continue; }
      const v = w[j];
      out += (v === 'e' || v === 'i') ? '6' : '7';
      i = j;
      continue;
    }
    if (c === 'x') { out += '70'; i++; continue; }
    const cifra = SEMPLICI[c];
    if (cifra !== undefined) {
      out += cifra;
      let j = i + 1;
      while (w[j] === c) j++; // doppia
      i = j;
      continue;
    }
    i++;
  }
  return out;
}

export function verificaParola(parola, numero) {
  return parolaInNumero(parola) === String(numero);
}

// Spezza una data o un numero in pezzi dello schedario (coppie di cifre;
// se le cifre sono dispari il primo pezzo è da una cifra: 476 → 4 + 76).
export function spezzaNumero(numero) {
  const s = String(numero);
  const pezzi = [];
  let i = 0;
  if (s.length % 2 === 1) { pezzi.push(s[0]); i = 1; }
  for (; i < s.length; i += 2) pezzi.push(s.slice(i, i + 2));
  return pezzi;
}
