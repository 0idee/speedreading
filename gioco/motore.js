// Logica del gioco senza interfaccia: generatori di domande, punteggi,
// ripasso distanziato (scatola di Leitner) e profilo. Testabile con node --test.
import { CODICE, parolaInNumero, spezzaNumero } from './codice.js';
import { SCHEDARIO, PAROLE_CODICE, SIMBOLI, PONTI, OGGETTI, DATE, TESTI, PAROLE_CACCIA } from './dati.js';

// ---------- casualità ----------
export function creaRng(seed = Date.now()) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function mescola(arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function pesca(arr, n, rng) { return mescola(arr, rng).slice(0, n); }
function uno(arr, rng) { return arr[Math.floor(rng() * arr.length)]; }

// Domanda a scelta multipla: { tipo:'scelta', testo, emoji?, opzioni:[...], giusta: indice }
function scelta(testo, giusta, altre, rng, extra = {}) {
  const opzioni = mescola([giusta, ...altre], rng);
  return { tipo: 'scelta', testo, opzioni, giusta: opzioni.indexOf(giusta), ...extra };
}

// ---------- schedario personale ----------
export function schedarioDi(profilo) {
  const pers = profilo?.schedario || {};
  return SCHEDARIO.map(c => (pers[c.numero] ? { ...c, ...pers[c.numero], personale: true } : c));
}
export function cartaDi(schedario, numero) { return schedario.find(c => c.numero === String(numero)); }
export function etichetta(c) { return `${c.emoji || ''} ${c.parola}`.trim(); }

// ---------- isola 1 e 7: lettura ----------
export function contaParole(testo) { return String(testo).trim().split(/\s+/).filter(Boolean).length; }
// Oltre questa velocità un ragazzo non può aver letto davvero: il risultato non vale per il record.
export const PAM_MASSIME = 600;
export function calcolaPam(parole, secondi) { return secondi > 0 ? Math.round(parole * 60 / secondi) : 0; }
export function calcolaRendimento(pam, cc) { return Math.round(pam * cc / 100); }
export function preparaTesto(id, rng) {
  const t = TESTI.find(x => x.id === id) || uno(TESTI, rng);
  return {
    ...t,
    parole: contaParole(t.testo),
    domande: t.domande.map(q => scelta(q.d, q.giusta, q.altre, rng)),
  };
}

// ---------- isola 2: immagini vive ----------
export function domandeImmagini(rng, n = 10) {
  const out = [];
  const simboli = pesca(SIMBOLI, Math.ceil(n * 0.6), rng);
  for (const s of simboli) {
    const altre = pesca(SIMBOLI.filter(x => x.parola !== s.parola), 3, rng).map(x => `${x.emoji} ${x.simbolo}`);
    out.push(scelta(`Quale immagine fa «vedere» la parola «${s.parola}»?`, `${s.emoji} ${s.simbolo}`, altre, rng, { grande: s.parola }));
  }
  const ponti = pesca(PONTI, n - simboli.length, rng);
  for (const p of ponti) {
    const altre = pesca(PONTI.filter(x => x.parola !== p.parola), 3, rng).map(x => `${x.emoji} ${x.ponte}`);
    out.push(scelta(`Quale parola-ponte suona come «${p.parola}»?`, `${p.emoji} ${p.ponte}`, altre, rng, { grande: p.parola }));
  }
  return mescola(out, rng);
}

// ---------- isola 3: catene ----------
export function creaCatena(rng, lunghezza) { return pesca(OGGETTI, lunghezza, rng); }
// Punteggio della catena: quanti oggetti sono al posto giusto.
export function valutaCatena(catena, risposta) {
  let giusti = 0;
  catena.forEach((o, i) => { if (risposta[i] && risposta[i].parola === o.parola) giusti++; });
  return giusti;
}

// ---------- isola 4: codice ----------
const BANCA_CODICE = [...new Set([...PAROLE_CODICE, ...SCHEDARIO.map(c => c.parola)])]
  .map(p => ({ parola: p, numero: parolaInNumero(p) }))
  .filter(x => x.numero.length >= 1);

export function domandeCodice(rng, n = 10) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const tipo = i < 3 ? 'cifra' : uno(['parola', 'numero', 'parola', 'numero', 'cifraInv'], rng);
    if (tipo === 'cifra') {
      const c = uno(CODICE, rng);
      const altre = pesca(CODICE.filter(x => x.cifra !== c.cifra), 3, rng).map(x => x.suoni);
      out.push(scelta(`Che suono ha la cifra ${c.cifra}?`, c.suoni, altre, rng, { grande: String(c.cifra), aiuto: c.trucco }));
    } else if (tipo === 'cifraInv') {
      const c = uno(CODICE, rng);
      const altre = pesca(CODICE.filter(x => x.cifra !== c.cifra), 3, rng).map(x => String(x.cifra));
      out.push(scelta(`Quale cifra ha il suono «${c.suoni}»?`, String(c.cifra), altre, rng, { aiuto: c.trucco }));
    } else if (tipo === 'parola') {
      const w = uno(BANCA_CODICE.filter(x => x.numero.length >= 2 && x.numero.length <= 4), rng);
      out.push({ tipo: 'scrivi', testo: 'Che numero nasconde questa parola?', grande: w.parola, risposta: w.numero, aiuto: 'Conta i suoni delle consonanti; vocali e h non contano, le doppie valgono una volta.' });
    } else {
      const w = uno(BANCA_CODICE.filter(x => x.numero.length === 2 || x.numero.length === 3), rng);
      const altre = pesca(BANCA_CODICE.filter(x => x.numero !== w.numero), 3, rng).map(x => x.parola);
      out.push(scelta('Quale parola nasconde questo numero?', w.parola, altre, rng, { grande: w.numero }));
    }
  }
  return out;
}

// ---------- isola 5: schedario ----------
export function domandeSchedario(rng, schedario, numeri, n = 12) {
  const carte = numeri.map(x => cartaDi(schedario, x)).filter(Boolean);
  const scelte = [];
  while (scelte.length < n) scelte.push(...mescola(carte, rng));
  return scelte.slice(0, n).map((c, i) => {
    if (i % 3 === 2) {
      return { tipo: 'scrivi', testo: 'Che numero è questa immagine?', grande: etichetta(c), risposta: c.numero, carta: c.numero, veloce: true };
    }
    // distrattori: preferisci numeri con la stessa prima cifra (più insidiosi)
    const simili = schedario.filter(x => x.numero !== c.numero && x.numero[0] === c.numero[0]);
    const pool = simili.length >= 3 ? simili : schedario.filter(x => x.numero !== c.numero);
    const altre = pesca(pool, 3, rng).map(etichetta);
    return scelta('Qual è l\'immagine di questo numero?', etichetta(c), altre, rng, { grande: c.numero, carta: c.numero, veloce: true });
  });
}

// ---------- isola 6: date ----------
export function immaginiData(schedario, anno) {
  return spezzaNumero(anno).map(p => cartaDi(schedario, p));
}
export function testoImmagini(carte) { return carte.map(etichetta).join(' + '); }

export function domandeDate(rng, schedario, n = 10) {
  const date = [];
  while (date.length < n) date.push(...mescola(DATE, rng));
  return date.slice(0, n).map((d, i) => {
    const altre = pesca(DATE.filter(x => x.anno !== d.anno), 3, rng);
    if (i % 3 === 0) {
      return scelta(`In che anno? ${d.evento}`, d.anno, altre.map(x => x.anno), rng, { carta: `data:${d.anno}`, aiuto: `${d.anno} = ${testoImmagini(immaginiData(schedario, d.anno))}` });
    }
    if (i % 3 === 1) {
      return scelta(`${d.evento} (${d.anno}). Quali immagini dello schedario?`, testoImmagini(immaginiData(schedario, d.anno)), altre.map(x => testoImmagini(immaginiData(schedario, x.anno))), rng, { carta: `data:${d.anno}` });
    }
    return { tipo: 'scrivi', testo: `${d.evento}: scrivi l'anno.`, grande: testoImmagini(immaginiData(schedario, d.anno)), risposta: d.anno, carta: `data:${d.anno}` };
  });
}

// ---------- isola 7: caccia alla parola ----------
export function creaCaccia(rng, celle = 40) {
  const [bersaglio, simili] = uno(PAROLE_CACCIA, rng);
  const quante = 3 + Math.floor(rng() * 4);
  const riempitivi = OGGETTI.map(o => o.parola).filter(p => p !== bersaglio);
  const parole = [];
  for (let i = 0; i < quante; i++) parole.push(bersaglio);
  while (parole.length < celle) parole.push(rng() < 0.45 ? uno(simili, rng) : uno(riempitivi, rng));
  return { bersaglio, quante, parole: mescola(parole, rng) };
}

// ---------- isola 8: castello finale ----------
export function domandeFinale(rng, schedario, n = 12) {
  const tutti = [
    ...domandeImmagini(rng, 4),
    ...domandeCodice(rng, 8).slice(3),
    ...domandeSchedario(rng, schedario, schedario.map(c => c.numero), 6),
    ...domandeDate(rng, schedario, 4),
  ];
  return pesca(tutti, n, rng);
}

// ---------- correzione ----------
export function normalizzaRisposta(s) { return String(s ?? '').trim().replace(/\s+/g, ''); }
export function corretta(domanda, risposta) {
  if (domanda.tipo === 'scelta') return risposta === domanda.giusta;
  return normalizzaRisposta(risposta) === normalizzaRisposta(domanda.risposta);
}

// ---------- stelle ----------
export function stelle(punti, totale) {
  if (!totale) return 0;
  const p = punti / totale;
  if (p >= 0.9) return 3;
  if (p >= 0.7) return 2;
  if (p >= 0.5) return 1;
  return 0;
}

// ---------- date del calendario ----------
export function oggiStr(d = new Date()) {
  const z = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}
export function aggiungiGiorni(giorno, n) {
  const [y, m, d] = giorno.split('-').map(Number);
  return oggiStr(new Date(y, m - 1, d + n));
}

// ---------- scatola di Leitner ----------
// Scomparto 1 ogni giorno, 2 ogni 3 giorni, 3 una volta a settimana (dalla guida del corso).
export const INTERVALLI = { 1: 1, 2: 3, 3: 7 };

export function aggiungiCarta(scatola, id, oggi, subito = false) {
  if (scatola[id]) return scatola;
  return { ...scatola, [id]: { box: 1, due: subito ? oggi : aggiungiGiorni(oggi, 1) } };
}
export function aggiornaCarta(scatola, id, ok, oggi) {
  const c = scatola[id] || { box: 1, due: oggi };
  const box = ok ? Math.min(3, c.box + 1) : 1;
  return { ...scatola, [id]: { box, due: aggiungiGiorni(oggi, INTERVALLI[box]) } };
}
export function carteDaRipassare(scatola, oggi) {
  return Object.entries(scatola).filter(([, c]) => c.due <= oggi).map(([id]) => id);
}
export function contaScomparti(scatola) {
  const r = { 1: 0, 2: 0, 3: 0 };
  for (const c of Object.values(scatola)) r[c.box]++;
  return r;
}

// Domanda di ripasso per una carta: "num:23" oppure "data:1492".
export function domandaRipasso(id, schedario, rng) {
  if (id.startsWith('data:')) {
    const anno = id.slice(5);
    const d = DATE.find(x => x.anno === anno);
    return { tipo: 'scrivi', testo: `${d ? d.evento : ''}: in che anno?`, grande: '📜', risposta: anno, carta: id, aiuto: `${anno} = ${testoImmagini(immaginiData(schedario, anno))}` };
  }
  const numero = id.slice(4);
  const c = cartaDi(schedario, numero);
  if (rng() < 0.5) {
    const simili = schedario.filter(x => x.numero !== c.numero && x.numero[0] === c.numero[0]);
    const pool = simili.length >= 3 ? simili : schedario.filter(x => x.numero !== c.numero);
    return scelta('Qual è l\'immagine di questo numero?', etichetta(c), pesca(pool, 3, rng).map(etichetta), rng, { grande: c.numero, carta: id, veloce: true });
  }
  return { tipo: 'scrivi', testo: 'Che numero è questa immagine?', grande: etichetta(c), risposta: c.numero, carta: id, veloce: true };
}

// ---------- profilo e serie di giorni ----------
export function nuovoProfilo(nome, avatar, id) {
  return { id, nome: String(nome).trim(), avatar, gemme: 0, stelle: {}, record: {}, scatola: {}, schedario: {}, diario: [], serie: { ultimo: null, giorni: 0 } };
}
export function segnaGiorno(serie, oggi) {
  if (serie.ultimo === oggi) return serie;
  const ieri = aggiungiGiorni(oggi, -1);
  return { ultimo: oggi, giorni: serie.ultimo === ieri ? serie.giorni + 1 : 1 };
}
export function isolaSbloccata(profilo, indice, sbloccaTutto) {
  if (sbloccaTutto || indice === 0) return true;
  return (profilo.stelle[`isola${indice}`] || 0) >= 1;
}

// Medaglie calcolate dal profilo.
export function medaglie(p) {
  const totStelle = Object.values(p.stelle).reduce((a, b) => a + b, 0);
  const sc = contaScomparti(p.scatola);
  const lista = [
    { id: 'prima', nome: 'Prima stella', emoji: '⭐', ok: totStelle >= 1 },
    { id: 'esploratore', nome: 'Esploratore: 4 isole', emoji: '🧭', ok: Object.values(p.stelle).filter(s => s >= 1).length >= 4 },
    { id: 'tutte', nome: 'Tutte le isole', emoji: '🗺️', ok: Object.values(p.stelle).filter(s => s >= 1).length >= 8 },
    { id: 'tre', nome: 'Tre stelle in un\'isola', emoji: '🌟', ok: Object.values(p.stelle).some(s => s >= 3) },
    { id: 'serie3', nome: '3 giorni di fila', emoji: '🔥', ok: p.serie.giorni >= 3 },
    { id: 'serie7', nome: '7 giorni di fila', emoji: '🚒', ok: p.serie.giorni >= 7 },
    { id: 'scatola20', nome: '20 carte nello scomparto 3', emoji: '🗃️', ok: sc[3] >= 20 },
    { id: 'scatola111', nome: 'Schedario imparato', emoji: '🧠', ok: sc[3] >= 111 },
    { id: 'gemme100', nome: '100 gemme', emoji: '💎', ok: p.gemme >= 100 },
  ];
  return lista;
}
