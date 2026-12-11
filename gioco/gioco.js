// L'Isola della Memoria: interfaccia del gioco.
import { CODICE, parolaInNumero, normalizza } from './codice.js';
import { SCHEDARIO, BLOCCHI, TESTI, DATE } from './dati.js';
import * as M from './motore.js';

const CHIAVE = 'isola_memoria_v1';
const AVATARI = ['🦊', '🐼', '🐯', '🦉', '🐬', '🐙', '🦄', '🐲', '🐸', '🦁', '🐧', '🐝'];

const ISOLE = [
  { icona: '📖', nome: 'Leggi, chiudi, ripeti', tappa: 'Tappe 1 e 7', spiega: 'Leggi il testo una volta sola, poi il testo sparisce e rispondi a memoria. Rileggere dà l\'impressione di sapere: la memoria si rinforza quando provi a tirare fuori le cose.' },
  { icona: '🎨', nome: 'Immagini vive', tappa: 'Tappa 2', spiega: 'Il cervello butta via ciò che è normale e tiene ciò che lo colpisce. Le parole astratte diventano un simbolo, i nomi difficili una parola-ponte che suona simile.' },
  { icona: '🔗', nome: 'Catene', tappa: 'Tappa 3', spiega: 'Una parola da sola si perde; due parole legate in una scena si tengono per mano. Il primo oggetto fa qualcosa al secondo, il secondo al terzo… e la catena diventa una storia.' },
  { icona: '🔐', nome: 'Il codice segreto', tappa: 'Tappa 4', spiega: 'Ogni cifra è un suono consonantico. Con le vocali libere i suoni diventano parole, e i numeri, che non si vedono, diventano immagini.' },
  { icona: '🗃️', nome: 'Lo schedario', tappa: 'Tappa 5', spiega: 'Ogni numero da 0 a 100 ha la sua immagine fissa. Rispondi in meno di 2 secondi per il lampo ⚡. I numeri che giochi entrano nella tua scatola di ripasso.' },
  { icona: '📜', nome: 'Date di storia', tappa: 'Tappa 6', spiega: 'Una data si spezza in pezzi dello schedario: 1492 = toro + pugno. Le immagini si legano all\'evento con una scena buffa.' },
  { icona: '🔍', nome: 'Caccia alla parola', tappa: 'Tappa 7', spiega: 'Trova la parola senza leggere tutto: lo sguardo scorre e si ferma solo sul bersaglio. Attento alle parole che le somigliano!' },
  { icona: '🏰', nome: 'Il castello finale', tappa: 'Tappa 8', spiega: 'Domande da tutte le isole. Hai 3 vite: arriva in fondo per conquistare il castello.' },
];

// ---------- stato ----------
let S = carica();
let rng = M.creaRng();
const app = document.getElementById('app');

function carica() {
  try {
    const s = JSON.parse(localStorage.getItem(CHIAVE));
    if (s && Array.isArray(s.giocatori)) return { suoni: true, sbloccaTutto: false, ...s };
  } catch { /* stato rovinato: si riparte */ }
  return { giocatori: [], attivo: null, sbloccaTutto: false, suoni: true };
}
function salva() { localStorage.setItem(CHIAVE, JSON.stringify(S)); }
function io() { return S.giocatori.find(g => g.id === S.attivo); }
function aggiorna(fn) { const p = io(); fn(p); salva(); }
function oggi() { return M.oggiStr(); }

// ---------- utilità ----------
function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function stelleTxt(n, max = 3) { return '⭐'.repeat(n) + `<span class="stelle-vuote">${'⭐'.repeat(max - n)}</span>`; }
function mostra(html) { app.innerHTML = html; window.scrollTo(0, 0); }
function $(sel) { return app.querySelector(sel); }
function $$(sel) { return [...app.querySelectorAll(sel)]; }
function on(sel, ev, fn) { const el = $(sel); if (el) el.addEventListener(ev, fn); }

let audio;
function suono(ok) {
  if (!S.suoni) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(); const g = audio.createGain();
    o.connect(g); g.connect(audio.destination);
    o.frequency.value = ok ? 880 : 220; o.type = ok ? 'sine' : 'square';
    g.gain.setValueAtTime(0.08, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + (ok ? 0.25 : 0.35));
    o.start(); o.stop(audio.currentTime + 0.4);
  } catch { /* niente audio */ }
}
function festa(emoji = ['⭐', '🎉', '💎', '🌟']) {
  const box = document.getElementById('festa');
  for (let i = 0; i < 40; i++) {
    const s = document.createElement('span');
    s.textContent = emoji[i % emoji.length];
    s.style.left = Math.random() * 100 + 'vw';
    s.style.animationDelay = Math.random() * 0.8 + 's';
    box.appendChild(s);
    setTimeout(() => s.remove(), 3200);
  }
}
function barra() {
  const p = io();
  const tot = Object.values(p.stelle).reduce((a, b) => a + b, 0);
  return `<div class="barra"><span class="avatar">${p.avatar}</span><span>${esc(p.nome)}</span><span class="spazio"></span>
    <span class="pill">⭐ ${tot}</span><span class="pill">💎 ${p.gemme}</span><span class="pill">🔥 ${p.serie.giorni} ${p.serie.giorni === 1 ? 'giorno' : 'giorni'}</span></div>`;
}

// ---------- schermata giocatori ----------
function schermataGiocatori() {
  const lista = S.giocatori.map(g => `<button class="giocatore" data-id="${g.id}"><span class="avatar">${g.avatar}</span><b>${esc(g.nome)}</b><div class="muto piccolo">⭐ ${Object.values(g.stelle).reduce((a, b) => a + b, 0)} · 💎 ${g.gemme} · 🔥 ${g.serie.giorni}</div></button>`).join('');
  mostra(`
    <h1 class="titolo-gioco">🏝️ L'Isola della Memoria</h1>
    <p class="sotto">Otto isole, una per ogni tappa del corso. Chi gioca?</p>
    <div class="giocatori">${lista}
      <button class="giocatore" id="nuovo"><span class="avatar">➕</span><b>Nuovo giocatore</b></button>
    </div>
    <p style="text-align:center"><a class="link" href="../index.html">⬅ Torna a SpeedRead Trainer</a></p>`);
  $$('.giocatore[data-id]').forEach(b => b.addEventListener('click', () => { S.attivo = b.dataset.id; salva(); entra(); }));
  on('#nuovo', 'click', schermataNuovo);
}

function schermataNuovo() {
  let scelto = AVATARI[Math.floor(Math.random() * AVATARI.length)];
  mostra(`<h1 class="titolo-gioco">Nuovo giocatore</h1>
    <div class="carta">
      <label><b>Come ti chiami?</b><br><input type="text" id="nome" maxlength="20" autocomplete="off"></label>
      <p><b>Scegli il tuo animale</b></p>
      <div class="avatari">${AVATARI.map(a => `<button data-a="${a}" class="${a === scelto ? 'sel' : ''}">${a}</button>`).join('')}</div>
      <p class="riga"><button class="btn verde grande" id="crea">Si parte! ⛵</button><button class="btn chiaro" id="annulla">Annulla</button></p>
    </div>`);
  $('#nome').focus();
  $$('.avatari button').forEach(b => b.addEventListener('click', () => { scelto = b.dataset.a; $$('.avatari button').forEach(x => x.classList.toggle('sel', x === b)); }));
  on('#annulla', 'click', schermataGiocatori);
  on('#crea', 'click', () => {
    const nome = $('#nome').value.trim();
    if (!nome) { $('#nome').focus(); return; }
    const id = 'g' + Date.now().toString(36);
    S.giocatori.push(M.nuovoProfilo(nome, scelto, id));
    S.attivo = id; salva(); entra();
  });
}

function entra() {
  if (!io()) return schermataGiocatori();
  aggiorna(p => { p.serie = M.segnaGiorno(p.serie, oggi()); });
  mappa();
}

// ---------- mappa ----------
function mappa() {
  const p = io();
  const da = M.carteDaRipassare(p.scatola, oggi()).length;
  const isole = ISOLE.map((is, i) => {
    const aperta = M.isolaSbloccata(p, i, S.sbloccaTutto);
    const st = p.stelle[`isola${i + 1}`] || 0;
    return `<button class="isola ${aperta ? '' : 'chiusa'}" data-i="${i}" ${aperta ? '' : 'aria-disabled="true"'}>
      <span class="num">${i + 1}</span><div class="icona">${aperta ? is.icona : '🔒'}</div>
      <div class="nome">${is.nome}</div><div class="muto piccolo">${is.tappa}</div>
      <div class="stelle">${stelleTxt(st)}</div></button>`;
  }).join('');
  mostra(`${barra()}
    <h1 class="titolo-gioco">🏝️ L'Isola della Memoria</h1>
    <div class="carta ripasso riga">
      <div style="font-size:40px">🔁</div>
      <div class="spazio"><b>Ripasso del giorno</b><br><span class="piccolo">${da ? `${da} ${da === 1 ? 'carta ti aspetta' : 'carte ti aspettano'} nella scatola.` : 'Oggi la scatola è a posto. Torna domani!'}</span></div>
      <button class="btn ${da ? 'verde' : 'chiaro'} grande" id="ripasso">${da ? 'Ripassa' : 'Apri la scatola'}</button>
    </div>
    <div class="mappa">${isole}</div>
    <p class="riga" style="justify-content:center;margin-top:18px">
      <button class="btn chiaro" id="mio-sched">🗃️ Il mio schedario</button>
      <button class="btn chiaro" id="diario">📒 Diario e medaglie</button>
      <button class="btn chiaro" id="cambia">👥 Cambia giocatore</button>
      <button class="btn chiaro" id="genitori">⚙️ Per i genitori</button>
    </p>`);
  $$('.isola').forEach(b => b.addEventListener('click', () => {
    const i = Number(b.dataset.i);
    if (!M.isolaSbloccata(io(), i, S.sbloccaTutto)) { b.classList.add('lampo'); setTimeout(() => b.classList.remove('lampo'), 400); return; }
    introIsola(i);
  }));
  on('#ripasso', 'click', schermataRipasso);
  on('#mio-sched', 'click', mioSchedario);
  on('#diario', 'click', diario);
  on('#cambia', 'click', () => { S.attivo = null; salva(); schermataGiocatori(); });
  on('#genitori', 'click', genitori);
}

// ---------- introduzione isola ----------
function introIsola(i) {
  const is = ISOLE[i];
  let extra = '';
  if (i === 0) {
    extra = `<p><b>Scegli il testo</b></p><div class="riga">${TESTI.map(t => `<button class="btn chiaro scegli-testo" data-id="${t.id}">${esc(t.titolo)}</button>`).join('')}</div>`;
  } else if (i === 4) {
    extra = `<p><b>Quali numeri vuoi allenare?</b></p><div class="riga">${BLOCCHI.map(b => `<button class="btn chiaro scegli-blocco" data-id="${b.id}">${b.nome}</button>`).join('')}<button class="btn chiaro scegli-blocco" data-id="tutti">Tutti</button></div>`;
  } else if (i === 3) {
    extra = `<table class="piccolo"><tr><th>Cifra</th><th>Suono</th><th>Trucco</th></tr>${CODICE.map(c => `<tr><td><b>${c.cifra}</b></td><td>${esc(c.suoni)}</td><td>${esc(c.trucco)}</td></tr>`).join('')}</table>
      <p class="piccolo muto">Conta il suono, non la lettera. Vocali e h non contano; le doppie valgono una volta (tetto = 11).</p>`;
  }
  const bottone = (i === 0 || i === 4) ? '' : `<button class="btn verde grande" id="via">Gioca! ▶</button>`;
  mostra(`${barra()}
    <div class="carta">
      <div class="riga"><div style="font-size:56px">${is.icona}</div><div><h2>Isola ${i + 1}: ${is.nome}</h2><div class="muto">${is.tappa} del corso · record: ${stelleTxt(io().stelle[`isola${i + 1}`] || 0)}</div></div></div>
      <div class="suggerimento">${esc(is.spiega)}</div>
      ${extra}
      <p class="riga">${bottone}<button class="btn chiaro" id="mappa">⬅ Mappa</button></p>
    </div>`);
  on('#mappa', 'click', mappa);
  on('#via', 'click', () => avviaIsola(i));
  $$('.scegli-testo').forEach(b => b.addEventListener('click', () => giocaLettura(b.dataset.id)));
  $$('.scegli-blocco').forEach(b => b.addEventListener('click', () => {
    const numeri = b.dataset.id === 'tutti' ? SCHEDARIO.map(c => c.numero) : BLOCCHI.find(x => x.id === b.dataset.id).numeri;
    giocaQuiz(5, M.domandeSchedario(rng, M.schedarioDi(io()), numeri, 12), { nomeRecord: 'Schedario' });
  }));
}

function avviaIsola(i) {
  const sched = M.schedarioDi(io());
  switch (i) {
    case 1: return giocaQuiz(2, M.domandeImmagini(rng, 10));
    case 2: return giocaCatena();
    case 3: return giocaQuiz(4, M.domandeCodice(rng, 10));
    case 5: return giocaQuiz(6, M.domandeDate(rng, sched, 10));
    case 6: return giocaCaccia();
    case 7: return giocaQuiz(8, M.domandeFinale(rng, sched, 12), { vite: 3 });
    default: return mappa();
  }
}

// ---------- motore del quiz ----------
// isola: numero 1-8 (0 = ripasso). opzioni: { vite, ripasso }
function giocaQuiz(isola, domande, opzioni = {}) {
  let idx = 0, punti = 0, vite = opzioni.vite || 0, lampi = 0;
  const sbagliate = [];
  const risultati = [];
  const titolo = isola ? `${ISOLE[isola - 1].icona} ${ISOLE[isola - 1].nome}` : '🔁 Ripasso del giorno';

  function domanda() {
    const d = domande[idx];
    const t0 = performance.now();
    const corpo = d.tipo === 'scelta'
      ? `<div class="opzioni">${d.opzioni.map((o, k) => `<button class="opzione" data-k="${k}">${esc(o)}</button>`).join('')}</div>`
      : `<form id="f" class="riga" style="justify-content:center;margin-top:14px"><input type="text" id="r" inputmode="${/^\d+$/.test(d.risposta) ? 'numeric' : 'text'}" autocomplete="off" style="width:180px;text-align:center"><button class="btn verde">OK</button></form>`;
    mostra(`${barra()}
      <div class="riga" style="color:#fff;margin-top:10px"><b>${titolo}</b><span class="spazio"></span>
        ${vite ? `<span class="vite">${'❤️'.repeat(vite)}</span>` : ''}<span>${idx + 1} / ${domande.length}</span></div>
      <div class="progresso"><div style="width:${idx / domande.length * 100}%"></div></div>
      <div class="carta domanda">
        <div class="testo">${esc(d.testo)}</div>
        ${d.grande ? `<div class="grande">${esc(d.grande)}</div>` : ''}
        ${corpo}
        <div id="esito"></div>
      </div>
      <p style="text-align:center"><button class="link" id="esci">Esci</button></p>`);
    on('#esci', 'click', mappa);
    if (d.tipo === 'scelta') {
      $$('.opzione').forEach(b => b.addEventListener('click', () => rispondi(Number(b.dataset.k))));
    } else {
      $('#r').focus();
      on('#f', 'submit', e => { e.preventDefault(); const v = $('#r').value; if (v.trim()) rispondi(v); });
    }

    function rispondi(val) {
      const sec = (performance.now() - t0) / 1000;
      const ok = M.corretta(d, val);
      const lampo = ok && d.veloce && sec <= 2;
      if (ok) { punti++; if (lampo) lampi++; } else { sbagliate.push(d); if (vite) vite--; }
      risultati.push({ d, ok, sec });
      suono(ok);
      if (d.tipo === 'scelta') {
        $$('.opzione').forEach((b, k) => { b.disabled = true; if (k === d.giusta) b.classList.add('giusta'); else if (k === val) b.classList.add('sbagliata'); });
      } else {
        $('#r').disabled = true; $('#f button').disabled = true;
      }
      const giusta = d.tipo === 'scelta' ? d.opzioni[d.giusta] : d.risposta;
      const msg = ok
        ? `✅ Giusto!${lampo ? ' ⚡ Al volo!' : ''}`
        : `❌ Era: <b>${esc(giusta)}</b>`;
      $('#esito').innerHTML = `<div class="esito ${ok ? 'ok' : 'no'}">${msg}${d.aiuto ? `<div class="piccolo" style="font-weight:400;margin-top:4px">💡 ${esc(d.aiuto)}</div>` : ''}</div>
        <p style="text-align:center"><button class="btn grande" id="avanti">Avanti ➜</button></p>`;
      $('#avanti').focus();
      on('#avanti', 'click', () => {
        idx++;
        if ((opzioni.vite && vite <= 0) || idx >= domande.length) return fine();
        domanda();
      });
    }
  }

  function fine() {
    const totale = domande.length;
    const persa = opzioni.vite && vite <= 0 && idx < totale;
    const st = persa ? 0 : M.stelle(punti, totale);
    // ripasso distanziato
    aggiorna(p => {
      for (const r of risultati) {
        const id = r.d.carta ? (r.d.carta.startsWith('data:') ? r.d.carta : `num:${r.d.carta.replace(/^num:/, '')}`) : null;
        if (!id) continue;
        if (opzioni.ripasso) {
          if (!opzioni.giaAggiornate?.has(id)) p.scatola = M.aggiornaCarta(p.scatola, id, r.ok && r.sec <= 6, oggi());
        } else {
          p.scatola = M.aggiungiCarta(p.scatola, id, oggi());
          if (!r.ok) p.scatola = M.aggiornaCarta(p.scatola, id, false, oggi());
        }
      }
    });
    if (opzioni.ripasso && sbagliate.length && !opzioni.secondoGiro) {
      // le carte sbagliate tornano subito una volta, senza cambiare scomparto
      const gia = new Set(risultati.map(r => r.d.carta));
      return risultatoRipasso(punti, totale, () => giocaQuiz(0, M.mescola(sbagliate, rng), { ripasso: true, secondoGiro: true, giaAggiornate: gia }));
    }
    chiudiPartita(isola, { punti, totale, stelle: st, lampi, persa, nomeRecord: opzioni.nomeRecord });
  }
  domanda();
}

function risultatoRipasso(punti, totale, riprova) {
  aggiorna(p => { p.gemme += punti; p.diario.unshift({ giorno: oggi(), cosa: 'Ripasso del giorno', punti: `${punti}/${totale}` }); p.diario = p.diario.slice(0, 60); });
  mostra(`${barra()}<div class="carta risultato">
    <h2 style="text-align:center">🔁 Ripasso fatto!</h2>
    <div class="punti">${punti} su ${totale} · +${punti} 💎</div>
    <p style="text-align:center">Le carte sbagliate tornano nello scomparto 1. Riproviamole subito una volta?</p>
    <p class="riga" style="justify-content:center"><button class="btn verde grande" id="riprova">Riprova le sbagliate</button><button class="btn chiaro" id="mappa">Mappa</button></p></div>`);
  on('#riprova', 'click', riprova);
  on('#mappa', 'click', mappa);
}

function chiudiPartita(isola, r) {
  const chiave = `isola${isola}`;
  let nuove = 0, gemme = r.punti + r.lampi;
  aggiorna(p => {
    if (isola) {
      const prima = p.stelle[chiave] || 0;
      if (r.stelle > prima) { nuove = r.stelle - prima; p.stelle[chiave] = r.stelle; }
      gemme += nuove * 5;
      p.diario.unshift({ giorno: oggi(), cosa: ISOLE[isola - 1].nome, punti: `${r.punti}/${r.totale}`, stelle: r.stelle, extra: r.extra || '' });
      p.diario = p.diario.slice(0, 60);
      if (r.record && r.record[1] > 0) {
        const [k, v] = r.record;
        if (!(p.record[k] >= v)) { p.record[k] = v; r.nuovoRecord = true; }
      }
    } else {
      p.diario.unshift({ giorno: oggi(), cosa: 'Ripasso del giorno', punti: `${r.punti}/${r.totale}` });
    }
    p.gemme += gemme;
  });
  if (r.stelle === 3 || nuove) festa();
  const sblocca = isola && isola < 8 && nuove && (io().stelle[chiave] || 0) >= 1 && !S.sbloccaTutto && nuove === (io().stelle[chiave]);
  mostra(`${barra()}<div class="carta risultato">
    <h2 style="text-align:center">${r.persa ? '💔 Vite finite!' : isola ? `${ISOLE[isola - 1].icona} ${ISOLE[isola - 1].nome}` : '🔁 Ripasso fatto!'}</h2>
    ${isola ? `<div class="stelle">${stelleTxt(r.stelle)}</div>` : ''}
    <div class="punti">${r.punti} su ${r.totale}${r.lampi ? ` · ⚡ ${r.lampi} al volo` : ''} · +${gemme} 💎</div>
    ${r.extra ? `<p style="text-align:center">${r.extra}</p>` : ''}
    ${r.nuovoRecord ? '<p style="text-align:center;font-weight:800">🏅 Nuovo record personale!</p>' : ''}
    ${sblocca ? `<p style="text-align:center;font-weight:800">🔓 Hai sbloccato l'isola ${isola + 1}: ${ISOLE[isola].nome}!</p>` : ''}
    ${!r.stelle && isola ? '<p style="text-align:center">Serve almeno metà delle risposte giuste per la prima stella. Riprova!</p>' : ''}
    <p class="riga" style="justify-content:center">${isola ? `<button class="btn verde grande" id="ancora">Ancora</button>` : ''}<button class="btn chiaro grande" id="mappa">🗺️ Mappa</button></p></div>`);
  on('#mappa', 'click', mappa);
  on('#ancora', 'click', () => introIsola(isola - 1));
}

// ---------- isola 1: lettura ----------
function giocaLettura(id) {
  const t = M.preparaTesto(id, rng);
  mostra(`${barra()}<div class="carta">
    <h2>📖 ${esc(t.titolo)}</h2>
    <div class="suggerimento">Leggi con attenzione, <b>una volta sola</b>: quando premi «Ho finito» il testo sparisce e arrivano ${t.domande.length} domande. Conta capire, non correre!</div>
    <p style="text-align:center"><button class="btn verde grande" id="via">Via! ⏱️</button></p></div>`);
  on('#via', 'click', () => {
    const t0 = performance.now();
    mostra(`${barra()}<div class="carta"><div class="riga"><h2>📖 ${esc(t.titolo)}</h2><span class="spazio"></span><span class="timer" id="tm">0 s</span></div>
      <div class="testo-lettura">${esc(t.testo)}</div>
      <p style="text-align:center"><button class="btn grande" id="fatto">Ho finito ✋</button></p></div>`);
    const iv = setInterval(() => { const el = $('#tm'); if (el) el.textContent = Math.round((performance.now() - t0) / 1000) + ' s'; else clearInterval(iv); }, 500);
    on('#fatto', 'click', () => {
      clearInterval(iv);
      const sec = (performance.now() - t0) / 1000;
      domandeLettura(t, sec);
    });
  });
}

function domandeLettura(t, sec) {
  let idx = 0, punti = 0;
  function domanda() {
    const d = t.domande[idx];
    mostra(`${barra()}<div class="carta domanda">
      <div class="muto">Domanda ${idx + 1} di ${t.domande.length} · a libro chiuso!</div>
      <div class="testo">${esc(d.testo)}</div>
      <div class="opzioni">${d.opzioni.map((o, k) => `<button class="opzione" data-k="${k}">${esc(o)}</button>`).join('')}</div>
      <div id="esito"></div></div>`);
    $$('.opzione').forEach(b => b.addEventListener('click', () => {
      const k = Number(b.dataset.k); const ok = k === d.giusta;
      if (ok) punti++;
      suono(ok);
      $$('.opzione').forEach((x, j) => { x.disabled = true; if (j === d.giusta) x.classList.add('giusta'); else if (j === k) x.classList.add('sbagliata'); });
      $('#esito').innerHTML = `<p style="text-align:center"><button class="btn grande" id="avanti">Avanti ➜</button></p>`;
      on('#avanti', 'click', () => { idx++; if (idx < t.domande.length) domanda(); else fine(); });
    }));
  }
  function fine() {
    const pam = M.calcolaPam(t.parole, sec);
    const cc = Math.round(punti / t.domande.length * 100);
    const rend = M.calcolaRendimento(pam, cc);
    const troppoVeloce = pam > M.PAM_MASSIME;
    const extra = troppoVeloce
      ? `${t.parole} parole in ${Math.round(sec)} secondi: troppo in fretta per averle lette davvero! Questa volta il rendimento non vale per il record.`
      : `${t.parole} parole in ${Math.round(sec)} secondi = <b>${pam} parole al minuto</b> · comprensione <b>${cc}</b> · rendimento <b>${rend}</b><br><span class="piccolo muto">Il rendimento premia chi capisce: leggere in fretta senza capire non conviene.</span>`;
    chiudiPartita(1, { punti, totale: t.domande.length, stelle: M.stelle(punti, t.domande.length), lampi: 0, extra, record: troppoVeloce ? null : ['rendimento', rend] });
  }
  domanda();
}

// ---------- isola 3: catene ----------
function giocaCatena() {
  const giri = [5, 7, 10];
  let g = 0, punti = 0, totale = 0, migliore = 0;
  function giro() {
    const catena = M.creaCatena(rng, giri[g]);
    let k = 0;
    function mostraOggetto() {
      const o = catena[k], prima = catena[k - 1];
      mostra(`${barra()}<div class="carta">
        <div class="riga"><b>🔗 Catena ${g + 1} di ${giri.length}</b><span class="spazio"></span><span>${k + 1} / ${catena.length}</span></div>
        <div class="oggetto-grande">${o.emoji}</div><h2 style="text-align:center">${esc(o.parola)}</h2>
        <div class="suggerimento">${prima ? `Inventa una scena buffa: <b>${esc(prima.emoji)} ${esc(prima.parola)}</b> fa qualcosa a <b>${esc(o.emoji)} ${esc(o.parola)}</b>. Grande, esagerata, in movimento!` : 'Questo è il primo anello. Immaginalo enorme, con colori e suoni.'}</div>
        <p style="text-align:center"><button class="btn grande" id="avanti">${k + 1 < catena.length ? 'Ho la scena ➜' : 'Ho finito la catena ✋'}</button></p></div>`);
      $('#avanti').focus();
      on('#avanti', 'click', () => { k++; if (k < catena.length) mostraOggetto(); else ricorda(catena); });
    }
    mostraOggetto();
  }
  function ricorda(catena) {
    const risposta = [];
    const scelte = M.mescola([...catena, ...M.pesca(M.creaCatena(rng, 12).filter(x => !catena.some(c => c.parola === x.parola)), Math.min(3, giri[g] - 3), rng)], rng);
    function disegna() {
      mostra(`${barra()}<div class="carta">
        <b>🔗 Rimetti la catena in ordine</b><p class="muto piccolo">Tocca gli oggetti dal primo all'ultimo. Attenzione: qualcuno non c'era!</p>
        <div class="catena-slot">${risposta.map((o, i) => `<span>${i + 1}. ${o.emoji} ${esc(o.parola)}</span>`).join('') || '<span class="muto" style="border:0">…</span>'}</div>
        <div class="scelte-catena">${scelte.map((o, i) => `<button data-i="${i}" ${risposta.includes(o) ? 'disabled' : ''}>${o.emoji} ${esc(o.parola)}</button>`).join('')}</div>
        <p class="riga"><button class="btn chiaro" id="annulla" ${risposta.length ? '' : 'disabled'}>↩ Annulla l'ultimo</button><span class="spazio"></span><button class="btn verde" id="controlla" ${risposta.length === catena.length ? '' : 'disabled'}>Controlla</button></p></div>`);
      $$('.scelte-catena button').forEach(b => b.addEventListener('click', () => { if (risposta.length < catena.length) { risposta.push(scelte[Number(b.dataset.i)]); disegna(); } }));
      on('#annulla', 'click', () => { risposta.pop(); disegna(); });
      on('#controlla', 'click', () => esito(catena, risposta));
    }
    disegna();
  }
  function esito(catena, risposta) {
    const giusti = M.valutaCatena(catena, risposta);
    punti += giusti; totale += catena.length;
    if (giusti === catena.length) migliore = Math.max(migliore, catena.length);
    suono(giusti === catena.length);
    mostra(`${barra()}<div class="carta">
      <h2>${giusti === catena.length ? '🎉 Catena perfetta!' : `${giusti} su ${catena.length} al posto giusto`}</h2>
      <table>${catena.map((o, i) => `<tr><td>${i + 1}</td><td>${o.emoji} ${esc(o.parola)}</td><td>${risposta[i]?.parola === o.parola ? '✅' : `❌ ${esc(risposta[i]?.parola || '')}`}</td></tr>`).join('')}</table>
      <p style="text-align:center"><button class="btn grande" id="avanti">${g + 1 < giri.length ? 'Catena successiva ➜' : 'Risultato'}</button></p></div>`);
    on('#avanti', 'click', () => { g++; if (g < giri.length) giro(); else chiudiPartita(3, { punti, totale, stelle: M.stelle(punti, totale), lampi: 0, record: ['catena', migliore], extra: migliore ? `Catena perfetta più lunga: <b>${migliore}</b> oggetti` : '' }); });
  }
  giro();
}

// ---------- isola 7: caccia alla parola ----------
function giocaCaccia() {
  const giri = 3;
  let g = 0, punti = 0, totale = 0, tempoTot = 0;
  function giro() {
    const c = M.creaCaccia(rng);
    const sel = new Set();
    const t0 = performance.now();
    mostra(`${barra()}<div class="carta">
      <div class="riga"><b>🔍 Caccia ${g + 1} di ${giri}</b><span class="spazio"></span><span class="timer" id="tm">0 s</span></div>
      <p style="font-size:22px;text-align:center">Trova tutte le volte che compare <b style="font-size:30px;color:var(--viola)">${esc(c.bersaglio)}</b></p>
      <div class="griglia-caccia">${c.parole.map((p, i) => `<button data-i="${i}">${esc(p)}</button>`).join('')}</div>
      <p style="text-align:center"><button class="btn verde grande" id="fatto">Fatto!</button></p></div>`);
    const iv = setInterval(() => { const el = $('#tm'); if (el) el.textContent = Math.round((performance.now() - t0) / 1000) + ' s'; else clearInterval(iv); }, 500);
    $$('.griglia-caccia button').forEach(b => b.addEventListener('click', () => { const i = Number(b.dataset.i); if (sel.has(i)) sel.delete(i); else sel.add(i); b.classList.toggle('sel'); }));
    on('#fatto', 'click', () => {
      clearInterval(iv);
      const sec = (performance.now() - t0) / 1000;
      let presi = 0, errori = 0;
      $$('.griglia-caccia button').forEach(b => {
        const i = Number(b.dataset.i); const giusta = c.parole[i] === c.bersaglio;
        b.disabled = true; b.classList.remove('sel');
        if (giusta && sel.has(i)) { presi++; b.classList.add('giusta'); }
        else if (giusta) b.classList.add('giusta'), b.style.opacity = '.6';
        else if (sel.has(i)) { errori++; b.classList.add('sbagliata'); }
      });
      const p = Math.max(0, presi - errori);
      punti += p; totale += c.quante; tempoTot += sec;
      suono(p === c.quante);
      $('#fatto').outerHTML = `<div class="esito ${p === c.quante ? 'ok' : 'no'}">Trovate ${presi} su ${c.quante}${errori ? `, ${errori} sbagliate (valgono -1)` : ''} in ${Math.round(sec)} secondi.</div>
        <p style="text-align:center"><button class="btn grande" id="avanti">${g + 1 < giri ? 'Caccia successiva ➜' : 'Risultato'}</button></p>`;
      on('#avanti', 'click', () => {
        g++;
        if (g < giri) return giro();
        const tempo = Math.round(tempoTot);
        chiudiPartita(7, { punti, totale, stelle: M.stelle(punti, totale), lampi: 0, extra: `Tempo totale: ${tempo} secondi` });
      });
    });
  }
  giro();
}

// ---------- ripasso del giorno ----------
function schermataRipasso() {
  const p = io();
  const ids = M.carteDaRipassare(p.scatola, oggi());
  const sc = M.contaScomparti(p.scatola);
  if (ids.length) {
    const sched = M.schedarioDi(p);
    const domande = M.mescola(ids, rng).slice(0, 30).map(id => M.domandaRipasso(id, sched, rng));
    return giocaQuiz(0, domande, { ripasso: true });
  }
  mostra(`${barra()}<div class="carta">
    <h2>🗃️ La tua scatola</h2>
    <p><span class="box">1️⃣ ogni giorno: ${sc[1]}</span><span class="box">2️⃣ ogni 3 giorni: ${sc[2]}</span><span class="box">3️⃣ ogni settimana: ${sc[3]}</span></p>
    <div class="suggerimento">Carta indovinata al volo → sale di uno scomparto. Sbagliata o lenta → torna nell'1. Quando tutte le carte stanno nel 3, lo schedario è imparato!</div>
    <p>Oggi non ci sono carte da ripassare. Vuoi mettere nella scatola un blocco di numeri nuovo, da ripassare subito?</p>
    <div class="riga">${BLOCCHI.map(b => `<button class="btn chiaro blocco" data-id="${b.id}">${b.nome}</button>`).join('')}</div>
    <p><button class="btn chiaro" id="mappa">⬅ Mappa</button></p></div>`);
  $$('.blocco').forEach(b => b.addEventListener('click', () => {
    const blocco = BLOCCHI.find(x => x.id === b.dataset.id);
    aggiorna(p2 => { for (const n of blocco.numeri) p2.scatola = M.aggiungiCarta(p2.scatola, `num:${n}`, oggi(), true); });
    schermataRipasso();
  }));
  on('#mappa', 'click', mappa);
}

// ---------- il mio schedario ----------
function mioSchedario() {
  const sched = M.schedarioDi(io());
  mostra(`${barra()}<div class="carta">
    <div class="riga"><h2>🗃️ Il mio schedario</h2><span class="spazio"></span><button class="btn chiaro" id="mappa">⬅ Mappa</button></div>
    <p class="muto">Una parola non ti dice niente? Toccala e scegline una tua: le immagini personali si ricordano meglio. L'unica regola è rispettare il codice.</p>
    <div class="schedario-griglia">${sched.map(c => `<button class="carta-sched ${c.personale ? 'pers' : ''}" data-n="${c.numero}"><div class="n">${c.numero}</div><div class="e">${c.emoji || '❔'}</div><div>${esc(c.parola)}</div></button>`).join('')}</div></div>`);
  on('#mappa', 'click', mappa);
  $$('.carta-sched').forEach(b => b.addEventListener('click', () => modificaCarta(b.dataset.n)));
}

function modificaCarta(numero) {
  const orig = SCHEDARIO.find(c => c.numero === numero);
  const att = M.cartaDi(M.schedarioDi(io()), numero);
  mostra(`${barra()}<div class="carta">
    <h2>Numero ${numero}</h2>
    <p>Parola originale: <b>${orig.emoji} ${esc(orig.parola)}</b></p>
    <div class="riga"><label>La tua parola<br><input type="text" id="parola" value="${esc(att.parola)}" maxlength="24"></label>
    <label>Emoji o simbolo (facoltativo)<br><input type="text" id="emoji" value="${esc(att.emoji || '')}" maxlength="8" style="width:120px"></label></div>
    <div id="verifica" class="esito"></div>
    <p class="riga"><button class="btn verde" id="salva">Salva</button><button class="btn chiaro" id="orig">Rimetti l'originale</button><button class="btn chiaro" id="indietro">Indietro</button></p></div>`);
  const verifica = () => {
    const w = $('#parola').value;
    const n = parolaInNumero(w);
    const ok = normalizza(w).length > 0 && n === numero;
    $('#verifica').className = 'esito ' + (ok ? 'ok' : 'no');
    $('#verifica').innerHTML = ok ? `✅ «${esc(w)}» = ${numero}: rispetta il codice!` : `❌ «${esc(w)}» nasconde il numero ${n || '(nessuno)'}, non ${numero}.`;
    $('#salva').disabled = !ok;
  };
  $('#parola').addEventListener('input', verifica); verifica();
  on('#salva', 'click', () => { aggiorna(p => { p.schedario[numero] = { parola: $('#parola').value.trim(), emoji: $('#emoji').value.trim() }; }); mioSchedario(); });
  on('#orig', 'click', () => { aggiorna(p => { delete p.schedario[numero]; }); mioSchedario(); });
  on('#indietro', 'click', mioSchedario);
}

// ---------- diario ----------
function diario() {
  const p = io();
  const sc = M.contaScomparti(p.scatola);
  const righe = ISOLE.map((is, i) => `<tr><td>${is.icona} ${is.nome}</td><td>${stelleTxt(p.stelle[`isola${i + 1}`] || 0)}</td></tr>`).join('');
  const med = M.medaglie(p).map(m => `<div class="medaglia ${m.ok ? '' : 'no'}"><div class="e">${m.emoji}</div><div class="piccolo">${esc(m.nome)}</div></div>`).join('');
  const storia = p.diario.slice(0, 20).map(d => `<tr><td>${d.giorno.split('-').reverse().join('/')}</td><td>${esc(d.cosa)}</td><td>${esc(d.punti)}</td><td>${d.stelle !== undefined ? '⭐'.repeat(d.stelle) : ''}</td></tr>`).join('');
  mostra(`${barra()}<div class="carta">
    <div class="riga"><h2>📒 Il diario di ${esc(p.nome)}</h2><span class="spazio"></span><button class="btn chiaro" id="mappa">⬅ Mappa</button></div>
    <p class="muto">Ognuno gioca contro il proprio record, mai contro gli altri.</p>
    <h3>Medaglie</h3><div class="medaglie">${med}</div>
    <h3>Record</h3>
    <p>📖 Rendimento di lettura: <b>${p.record.rendimento ?? '–'}</b> · 🔗 Catena perfetta più lunga: <b>${p.record.catena || '–'}</b> · 🔥 Giorni di fila: <b>${p.serie.giorni}</b></p>
    <h3>Scatola del ripasso</h3>
    <p><span class="box">1️⃣ ${sc[1]}</span><span class="box">2️⃣ ${sc[2]}</span><span class="box">3️⃣ ${sc[3]}</span></p>
    <h3>Isole</h3><table>${righe}</table>
    <h3>Ultime partite</h3><table>${storia || '<tr><td class="muto">Ancora nessuna partita.</td></tr>'}</table></div>`);
  on('#mappa', 'click', mappa);
}

// ---------- genitori ----------
function genitori() {
  const p = io();
  mostra(`${barra()}<div class="carta">
    <h2>⚙️ Per i genitori</h2>
    <p><label><input type="checkbox" id="sblocca" ${S.sbloccaTutto ? 'checked' : ''}> Sblocca tutte le isole (per seguire il calendario del corso invece dell'ordine del gioco)</label></p>
    <p><label><input type="checkbox" id="suoni" ${S.suoni ? 'checked' : ''}> Suoni</label></p>
    <p class="muto piccolo">I dati restano solo in questo browser. Ogni isola corrisponde a una tappa del corso: 1 lettura e «leggi, chiudi, ripeti», 2 immagini vive, 3 catene, 4 codice, 5 schedario, 6 date, 7 scrematura, 8 ripasso di tutto.</p>
    <p class="riga"><button class="btn rosso" id="cancella">Cancella il giocatore ${esc(p.nome)}</button><button class="btn chiaro" id="mappa">⬅ Mappa</button></p>
    <div id="conferma"></div></div>`);
  on('#sblocca', 'change', e => { S.sbloccaTutto = e.target.checked; salva(); });
  on('#suoni', 'change', e => { S.suoni = e.target.checked; salva(); });
  on('#mappa', 'click', mappa);
  on('#cancella', 'click', () => {
    $('#conferma').innerHTML = `<div class="esito no">Sicuro? Stelle, gemme e scatola di ${esc(p.nome)} andranno perse. <button class="btn rosso" id="si">Sì, cancella</button></div>`;
    on('#si', 'click', () => { S.giocatori = S.giocatori.filter(g => g.id !== p.id); S.attivo = null; salva(); schermataGiocatori(); });
  });
}

// ---------- avvio ----------
if (io()) entra(); else schermataGiocatori();
