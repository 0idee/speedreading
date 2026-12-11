import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from './motore.js';
import { parolaInNumero } from './codice.js';
import { SCHEDARIO, BLOCCHI } from './dati.js';

const rng = () => M.creaRng(42);

test('domande a scelta: la risposta giusta è fra le opzioni', () => {
  const r = rng();
  const sched = SCHEDARIO;
  const tutte = [
    ...M.domandeImmagini(r, 10), ...M.domandeCodice(r, 30),
    ...M.domandeSchedario(r, sched, BLOCCHI[1].numeri, 12), ...M.domandeDate(r, sched, 12),
    ...M.domandeFinale(r, sched, 12), ...M.preparaTesto('vulcani', r).domande,
  ];
  for (const d of tutte) {
    if (d.tipo === 'scelta') {
      assert.equal(d.opzioni.length, 4, d.testo);
      assert.ok(d.giusta >= 0);
      assert.equal(new Set(d.opzioni).size, 4, `opzioni ripetute: ${d.testo} ${d.opzioni}`);
    } else {
      assert.ok(d.risposta.length > 0);
    }
  }
});

test('codice: le parole proposte per un numero lo rispettano', () => {
  const r = rng();
  for (const d of M.domandeCodice(r, 60)) {
    if (d.tipo === 'scelta' && /^\d+$/.test(d.grande || '') && d.testo.startsWith('Quale parola')) {
      assert.equal(parolaInNumero(d.opzioni[d.giusta]), d.grande);
      d.opzioni.forEach((o, i) => { if (i !== d.giusta) assert.notEqual(parolaInNumero(o), d.grande); });
    }
    if (d.tipo === 'scrivi') assert.equal(parolaInNumero(d.grande), d.risposta);
  }
});

test('correzione delle risposte scritte', () => {
  assert.ok(M.corretta({ tipo: 'scrivi', risposta: '05' }, ' 05 '));
  assert.ok(!M.corretta({ tipo: 'scrivi', risposta: '05' }, '5'));
  assert.ok(M.corretta({ tipo: 'scelta', giusta: 2 }, 2));
});

test('stelle', () => {
  assert.equal(M.stelle(10, 10), 3);
  assert.equal(M.stelle(7, 10), 2);
  assert.equal(M.stelle(5, 10), 1);
  assert.equal(M.stelle(4, 10), 0);
});

test('PAM e rendimento come nel corso', () => {
  assert.equal(M.calcolaPam(235, 90), 157);
  assert.equal(M.calcolaRendimento(157, 80), 126);
});

test('scatola di Leitner', () => {
  let s = M.aggiungiCarta({}, 'num:23', '2026-12-11');
  assert.deepEqual(s['num:23'], { box: 1, due: '2026-12-12' });
  assert.deepEqual(M.carteDaRipassare(s, '2026-12-11'), []);
  assert.deepEqual(M.carteDaRipassare(s, '2026-12-12'), ['num:23']);
  s = M.aggiornaCarta(s, 'num:23', true, '2026-12-12');
  assert.deepEqual(s['num:23'], { box: 2, due: '2026-12-15' });
  s = M.aggiornaCarta(s, 'num:23', true, '2026-12-15');
  assert.deepEqual(s['num:23'], { box: 3, due: '2026-12-22' });
  s = M.aggiornaCarta(s, 'num:23', false, '2026-12-22');
  assert.deepEqual(s['num:23'], { box: 1, due: '2026-12-23' });
  assert.deepEqual(M.contaScomparti(s), { 1: 1, 2: 0, 3: 0 });
});

test('serie di giorni', () => {
  let s = { ultimo: null, giorni: 0 };
  s = M.segnaGiorno(s, '2026-12-11');
  s = M.segnaGiorno(s, '2026-12-11');
  s = M.segnaGiorno(s, '2026-12-12');
  assert.equal(s.giorni, 2);
  s = M.segnaGiorno(s, '2026-12-14');
  assert.equal(s.giorni, 1);
});

test('schedario personale sostituisce le parole', () => {
  const p = M.nuovoProfilo('Anna', '🦊', 'a');
  p.schedario['24'] = { parola: 'nuora', emoji: '👰' };
  const s = M.schedarioDi(p);
  assert.equal(M.cartaDi(s, '24').parola, 'nuora');
  assert.equal(M.testoImmagini(M.immaginiData(s, '1492')), '🐂 toro + 👊 pugno');
});

test('caccia: il bersaglio compare il numero di volte dichiarato', () => {
  const r = rng();
  for (let i = 0; i < 20; i++) {
    const c = M.creaCaccia(r);
    assert.equal(c.parole.filter(p => p === c.bersaglio).length, c.quante);
  }
});

test('catena', () => {
  const c = M.creaCatena(rng(), 7);
  assert.equal(c.length, 7);
  assert.equal(M.valutaCatena(c, c), 7);
  assert.equal(M.valutaCatena(c, [...c].reverse()), 1);
});

test('il file unico è aggiornato (rigeneralo con node gioco/crea-file-unico.mjs)', async () => {
  const { execFileSync } = await import('node:child_process');
  const { readFileSync, mkdtempSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const out = join(mkdtempSync(join(tmpdir(), 'isola-')), 'x.html');
  execFileSync(process.execPath, [new URL('./crea-file-unico.mjs', import.meta.url).pathname, out]);
  assert.equal(readFileSync(out, 'utf8'), readFileSync(new URL('./isola-della-memoria.html', import.meta.url), 'utf8'));
});
