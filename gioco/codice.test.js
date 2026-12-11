import test from 'node:test';
import assert from 'node:assert/strict';
import { parolaInNumero, spezzaNumero } from './codice.js';
import { SCHEDARIO } from './dati.js';

test('soluzioni esercizio A del corso', () => {
  const attese = { gatto: '71', mela: '35', pane: '92', luna: '52', fiore: '84', sole: '05', cane: '72', barca: '947', topo: '19', gelato: '651', nuvola: '285', ghiaccio: '76', gnomo: '23', zaino: '02', fragola: '8475' };
  for (const [p, n] of Object.entries(attese)) assert.equal(parolaInNumero(p), n, p);
});

test('soluzioni esercizio B e regole', () => {
  const attese = { nido: '21', mulo: '35', ricotta: '471', metallo: '315', carne: '742', flauto: '851', tribuna: '1492', jet: '61', tetto: '11', mamma: '33', scimmia: '03', discesa: '100', famiglia: '835', 'caffè': '78', 'sofà': '08' };
  for (const [p, n] of Object.entries(attese)) assert.equal(parolaInNumero(p), n, p);
});

test('ogni parola dello schedario rispetta il codice', () => {
  for (const c of SCHEDARIO) assert.equal(parolaInNumero(c.parola), c.numero, `${c.numero} ${c.parola}`);
  assert.equal(SCHEDARIO.length, 111);
});

test('spezzaNumero', () => {
  assert.deepEqual(spezzaNumero(476), ['4', '76']);
  assert.deepEqual(spezzaNumero(1492), ['14', '92']);
  assert.deepEqual(spezzaNumero('8848'), ['88', '48']);
});
