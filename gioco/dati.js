// Contenuti del gioco, presi dalla guida del corso «Corso di memoria e metodo di studio».

// Schedario numerico per i bimbi (corso Promemoria), con le correzioni proposte
// nella guida: 22 nonno, 02 zaino, 77 cuoco, 67 giacca, 82 fune, 94 pera, 89 fiaba.
// 24, 44 e 68 non avevano una parola adatta: nero, aurora, ciuffo (si possono cambiare nel gioco).
const RAW = [
  ['0', 'osso', '🦴'], ['1', 'tè', '🍵'], ['2', 'Noè', '🌈'], ['3', 'amo', '🎣'], ['4', 're', '🤴'],
  ['5', 'ali', '🦋'], ['6', 'ciao', '👋'], ['7', 'oca', '🦢'], ['8', 'via', '🛣️'], ['9', 'boa', '🐍'],
  ['00', 'sasso', '🪨'], ['01', 'sedie', '🪑'], ['02', 'zaino', '🎒'], ['03', 'scimmia', '🐒'], ['04', 'suora', '📿'],
  ['05', 'sole', '☀️'], ['06', 'seggio', '💺'], ['07', 'secchio', '🪣'], ['08', 'sofà', '🛋️'], ['09', 'spia', '🕵️'],
  ['10', 'tazza', '☕'], ['11', 'tetto', '🏠'], ['12', 'tonno', '🐟'], ['13', 'duomo', '⛪'], ['14', 'toro', '🐂'],
  ['15', 'tela', '🖼️'], ['16', 'doccia', '🚿'], ['17', 'tacco', '👠'], ['18', 'tuffo', '🏊'], ['19', 'tappo', '🍾'],
  ['20', 'naso', '👃'], ['21', 'nido', '🐣'], ['22', 'nonno', '👴'], ['23', 'gnomo', '🧙'], ['24', 'nero', '🐈‍⬛'],
  ['25', 'Nilo', '🐊'], ['26', 'noce', '🌰'], ['27', 'nicchia', '🕳️'], ['28', 'nave', '🚢'], ['29', 'nube', '☁️'],
  ['30', 'mazza', '🏏'], ['31', 'moto', '🏍️'], ['32', 'mano', '✋'], ['33', 'mamma', '👩'], ['34', 'muro', '🧱'],
  ['35', 'molla', '🌀'], ['36', 'mici', '🐱'], ['37', 'mucca', '🐄'], ['38', 'muffa', '🦠'], ['39', 'mappa', '🗺️'],
  ['40', 'razzo', '🚀'], ['41', 'rete', '🥅'], ['42', 'rana', '🐸'], ['43', 'ramo', '🌿'], ['44', 'aurora', '🌅'],
  ['45', 'rullo', '🥁'], ['46', 'raggio', '🔆'], ['47', 'riga', '📏'], ['48', 'rovo', '🥀'], ['49', 'arpa', '🎶'],
  ['50', 'lazo', '🤠'], ['51', 'letto', '🛏️'], ['52', 'leone', '🦁'], ['53', 'lama', '🦙'], ['54', 'lire', '💶'],
  ['55', 'Lola', '🪆'], ['56', 'legge', '⚖️'], ['57', 'lago', '🏞️'], ['58', 'lava', '🌋'], ['59', 'lupo', '🐺'],
  ['60', 'gesso', '🖍️'], ['61', 'jet', '✈️'], ['62', 'genio', '🧞'], ['63', 'cima', '🏔️'], ['64', 'cero', '🕯️'],
  ['65', 'gel', '🧴'], ['66', 'ciuccio', '🍼'], ['67', 'giacca', '🧥'], ['68', 'ciuffo', '💇'], ['69', 'jeep', '🚙'],
  ['70', 'casa', '🏡'], ['71', 'chiodo', '🔩'], ['72', 'cane', '🐕'], ['73', 'gomma', '🛞'], ['74', 'carro', '🛒'],
  ['75', 'colla', '🍯'], ['76', 'ghiaccio', '🧊'], ['77', 'cuoco', '👨‍🍳'], ['78', 'caffè', '🫘'], ['79', 'gabbia', '🦜'],
  ['80', 'vasi', '🏺'], ['81', 'fata', '🧚'], ['82', 'fune', '🪢'], ['83', 'fiamma', '🔥'], ['84', 'faro', '🗼'],
  ['85', 'vela', '⛵'], ['86', 'ufficio', '🏢'], ['87', 'foca', '🦭'], ['88', 'fave', '🫛'], ['89', 'fiaba', '📖'],
  ['90', 'pizza', '🍕'], ['91', 'piatto', '🍽️'], ['92', 'pugno', '👊'], ['93', 'piuma', '🪶'], ['94', 'pera', '🍐'],
  ['95', 'palla', '⚽'], ['96', 'bacio', '💋'], ['97', 'bic', '🖊️'], ['98', 'puffi', '💙'], ['99', 'pipa', '🫧'],
  ['100', 'discesa', '🛷'],
];
export const SCHEDARIO = RAW.map(([numero, parola, emoji]) => ({ numero, parola, emoji }));

// Blocchi del calendario del corso (dalla tappa 4 in poi, 20 numeri a settimana circa).
export const BLOCCHI = [
  { id: 'b0', nome: '0–9 e 00–09', numeri: SCHEDARIO.slice(0, 20).map(c => c.numero) },
  { id: 'b1', nome: '10–29', numeri: range(10, 29) },
  { id: 'b2', nome: '30–49', numeri: range(30, 49) },
  { id: 'b3', nome: '50–69', numeri: range(50, 69) },
  { id: 'b4', nome: '70–89', numeri: range(70, 89) },
  { id: 'b5', nome: '90–100', numeri: range(90, 100) },
];
function range(a, b) { const r = []; for (let i = a; i <= b; i++) r.push(String(i)); return r; }

// Parole extra per il codice (oltre a quelle dello schedario).
export const PAROLE_CODICE = [
  'gatto', 'mela', 'pane', 'luna', 'fiore', 'barca', 'topo', 'gelato', 'nuvola', 'fragola',
  'nido', 'mulo', 'lana', 'riso', 'cena', 'piede', 'ricotta', 'metallo', 'carne', 'flauto',
  'tribuna', 'dado', 'lume', 'rosa', 'mare', 'neve', 'fumo', 'tavolo', 'libro', 'matita',
  'gufo', 'pollo', 'banana', 'limone', 'bosco', 'dente', 'regalo', 'treno', 'cavallo', 'pesce',
];

// Tappa 2: parole astratte → simbolo (dalla guida del corso, più qualche aggiunta).
export const SIMBOLI = [
  { parola: 'pace', simbolo: 'colomba con il ramo d\'ulivo', emoji: '🕊️' },
  { parola: 'tempo', simbolo: 'clessidra', emoji: '⏳' },
  { parola: 'giustizia', simbolo: 'bilancia', emoji: '⚖️' },
  { parola: 'amicizia', simbolo: 'due mani che si stringono', emoji: '🤝' },
  { parola: 'paura', simbolo: 'fantasma', emoji: '👻' },
  { parola: 'velocità', simbolo: 'ghepardo', emoji: '🐆' },
  { parola: 'silenzio', simbolo: 'dito sulle labbra', emoji: '🤫' },
  { parola: 'ricchezza', simbolo: 'forziere d\'oro', emoji: '💰' },
  { parola: 'memoria', simbolo: 'elefante', emoji: '🐘' },
  { parola: 'coraggio', simbolo: 'leone', emoji: '🦁' },
  { parola: 'libertà', simbolo: 'uccellino che esce dalla gabbia', emoji: '🐦' },
  { parola: 'fortuna', simbolo: 'quadrifoglio', emoji: '🍀' },
  { parola: 'vittoria', simbolo: 'coppa', emoji: '🏆' },
  { parola: 'energia', simbolo: 'fulmine', emoji: '⚡' },
  { parola: 'sapere', simbolo: 'pila di libri', emoji: '📚' },
  { parola: 'tristezza', simbolo: 'nuvola che piove', emoji: '🌧️' },
  { parola: 'idea', simbolo: 'lampadina', emoji: '💡' },
  { parola: 'sonno', simbolo: 'faccina che russa', emoji: '😴' },
];

// Tappa 2: parole-ponte per nomi difficili.
export const PONTI = [
  { parola: 'Longobardi', ponte: 'lunghe barbe', emoji: '🧔' },
  { parola: 'Carlo Magno', ponte: 'Carlo che mangia', emoji: '🍝' },
  { parola: 'magnifico', ponte: 'mangi un fico', emoji: '🫐' },
  { parola: 'Mesopotamia', ponte: 'mezza patata', emoji: '🥔' },
  { parola: 'Marte', ponte: 'martello', emoji: '🔨' },
  { parola: 'Saturno', ponte: 'il suo turno in fila', emoji: '🧍' },
  { parola: 'Mercurio', ponte: 'il mercato', emoji: '🛒' },
  { parola: 'Venezia', ponte: 'vene di zia', emoji: '🩸' },
];

// Tappa 3: oggetti per catene e coppie.
export const OGGETTI = [
  ['mela', '🍎'], ['chiave', '🔑'], ['ombrello', '☂️'], ['scarpa', '👟'], ['orologio', '⏰'],
  ['banana', '🍌'], ['chitarra', '🎸'], ['pinguino', '🐧'], ['bicicletta', '🚲'], ['candela', '🕯️'],
  ['torta', '🎂'], ['telefono', '📱'], ['palloncino', '🎈'], ['corona', '👑'], ['dinosauro', '🦕'],
  ['robot', '🤖'], ['fragola', '🍓'], ['martello', '🔨'], ['cappello', '🎩'], ['lumaca', '🐌'],
  ['razzo', '🚀'], ['gelato', '🍦'], ['tartaruga', '🐢'], ['libro', '📕'], ['occhiali', '👓'],
  ['calzino', '🧦'], ['ape', '🐝'], ['trombone', '🎺'], ['polpo', '🐙'], ['ananas', '🍍'],
  ['forbici', '✂️'], ['magnete', '🧲'], ['squalo', '🦈'], ['carota', '🥕'], ['dado', '🎲'],
  ['lampadina', '💡'], ['fungo', '🍄'], ['aquilone', '🪁'], ['granchio', '🦀'], ['zucca', '🎃'],
].map(([parola, emoji]) => ({ parola, emoji }));

export const PIANETI = [
  ['Mercurio', '🌡️'], ['Venere', '💃'], ['Terra', '🌍'], ['Marte', '🔨'],
  ['Giove', '⚡'], ['Saturno', '💍'], ['Urano', '🌀'], ['Nettuno', '🔱'],
].map(([parola, emoji]) => ({ parola, emoji }));

// Tappa 6: date di storia.
export const DATE = [
  { anno: '476', evento: 'Cade l\'Impero romano d\'Occidente' },
  { anno: '568', evento: 'I Longobardi arrivano in Italia' },
  { anno: '622', evento: 'Egira di Maometto' },
  { anno: '732', evento: 'Battaglia di Poitiers' },
  { anno: '800', evento: 'Carlo Magno incoronato imperatore' },
  { anno: '1096', evento: 'Comincia la prima crociata' },
  { anno: '1215', evento: 'Magna Charta in Inghilterra' },
  { anno: '1453', evento: 'Cade Costantinopoli' },
  { anno: '1492', evento: 'Colombo arriva in America' },
  { anno: '1517', evento: 'Lutero affigge le 95 tesi' },
  { anno: '1789', evento: 'Rivoluzione francese' },
  { anno: '1861', evento: 'Unità d\'Italia' },
  { anno: '1946', evento: 'Nasce la Repubblica italiana' },
  { anno: '1969', evento: 'Il primo uomo sulla Luna' },
];

// Tappa 1 e 7: testi brevi con domande (nuovi, per non rovinare i test del corso).
export const TESTI = [
  {
    id: 'camaleonte',
    titolo: 'Il camaleonte',
    testo: 'Il camaleonte è un rettile famoso per una dote speciale: cambia colore. Molti pensano che lo faccia per nascondersi, ma di solito non è così. Cambia colore soprattutto per comunicare con gli altri camaleonti, per esempio quando è arrabbiato o vuole attirare una compagna, e per regolare la temperatura del corpo: quando ha freddo diventa più scuro, perché i colori scuri assorbono più calore. Sotto la pelle ha cellule con minuscoli cristalli; quando questi si avvicinano o si allontanano, la luce viene riflessa in modo diverso e il colore cambia. Anche gli occhi sono straordinari: si muovono ognuno per conto suo, così il camaleonte può guardare avanti e indietro nello stesso momento. Per cacciare usa la lingua, che può essere lunga quasi il doppio del suo corpo e scatta fuori in una frazione di secondo per catturare gli insetti. Circa metà delle specie di camaleonte vive in Madagascar, una grande isola al largo dell\'Africa.',
    domande: [
      { d: 'Perché il camaleonte cambia colore, di solito?', giusta: 'Per comunicare e regolare la temperatura', altre: ['Per nascondersi dai predatori', 'Perché cambia la stagione', 'Per digerire meglio'] },
      { d: 'Cosa fa quando ha freddo?', giusta: 'Diventa più scuro', altre: ['Diventa più chiaro', 'Diventa verde', 'Si nasconde sotto terra'] },
      { d: 'Quanto può essere lunga la sua lingua?', giusta: 'Quasi il doppio del corpo', altre: ['Come una zampa', 'Metà del corpo', 'Dieci volte il corpo'] },
      { d: 'Dove vive circa metà delle specie?', giusta: 'In Madagascar', altre: ['In Australia', 'In Brasile', 'In India'] },
    ],
  },
  {
    id: 'vulcani',
    titolo: 'I vulcani',
    testo: 'Sotto i nostri piedi, a molti chilometri di profondità, le rocce sono così calde da fondere. Questa roccia fusa si chiama magma. Il magma è più leggero delle rocce che lo circondano, perciò tende a salire e si raccoglie in una specie di serbatoio, la camera magmatica. Quando la pressione diventa troppo forte, il magma risale lungo un condotto ed esce dal cratere: da quel momento non si chiama più magma ma lava. Alcuni vulcani eruttano in modo tranquillo, con fiumi di lava che scorrono lenti; altri esplodono e lanciano in aria cenere e lapilli. In Italia ci sono vulcani famosi. L\'Etna, in Sicilia, è il vulcano attivo più alto d\'Europa. Il Vesuvio, vicino a Napoli, nel 79 dopo Cristo seppellì sotto la cenere la città di Pompei, che gli archeologi hanno ritrovato quasi intatta. I vulcani non portano solo distruzione: la cenere rende la terra molto fertile, e per questo da sempre le persone coltivano vigne e frutteti sulle loro pendici.',
    domande: [
      { d: 'Come si chiama la roccia fusa quando è ancora sotto terra?', giusta: 'Magma', altre: ['Lava', 'Lapillo', 'Cratere'] },
      { d: 'Perché il magma sale?', giusta: 'È più leggero delle rocce intorno', altre: ['Lo spinge il vento', 'È attirato dal Sole', 'È più freddo delle rocce'] },
      { d: 'Quale città seppellì il Vesuvio nel 79 d.C.?', giusta: 'Pompei', altre: ['Napoli', 'Catania', 'Roma'] },
      { d: 'Perché si coltiva sulle pendici dei vulcani?', giusta: 'La cenere rende la terra fertile', altre: ['Fa più caldo d\'inverno', 'Piove di più', 'Non ci sono insetti'] },
    ],
  },
  {
    id: 'piramidi',
    titolo: 'Le piramidi di Giza',
    testo: 'Vicino al Cairo, in Egitto, si trovano le piramidi di Giza, costruite più di 4.500 anni fa. La più grande è quella del faraone Cheope: in origine era alta circa 146 metri e per quasi quattromila anni è stata la costruzione più alta del mondo. Le piramidi erano tombe. Gli Egizi credevano che dopo la morte il faraone continuasse a vivere, e la piramide doveva proteggere il suo corpo e i tesori che lo accompagnavano nell\'aldilà. Per costruire la piramide di Cheope servirono più di due milioni di blocchi di pietra, alcuni pesanti come un elefante. Per molto tempo si è pensato che a lavorare fossero schiavi, ma le scoperte degli archeologi raccontano un\'altra storia: gli operai erano lavoratori pagati, che vivevano in un villaggio vicino al cantiere, mangiavano pane e carne e, se si ferivano, venivano curati. I blocchi arrivavano anche via fiume, sul Nilo, e venivano trascinati su rampe con slitte di legno.',
    domande: [
      { d: 'A cosa servivano le piramidi?', giusta: 'Erano tombe dei faraoni', altre: ['Erano templi per pregare', 'Erano case dei sacerdoti', 'Erano magazzini di grano'] },
      { d: 'Quanto era alta in origine la piramide di Cheope?', giusta: 'Circa 146 metri', altre: ['Circa 46 metri', 'Circa 300 metri', 'Circa 1.000 metri'] },
      { d: 'Chi costruì le piramidi, secondo gli archeologi?', giusta: 'Operai pagati', altre: ['Schiavi in catene', 'Soldati romani', 'I faraoni stessi'] },
      { d: 'Come venivano spostati i blocchi?', giusta: 'Sul Nilo e su slitte lungo rampe', altre: ['Con camion', 'Con elefanti', 'Rotolando giù dalle colline'] },
    ],
  },
  {
    id: 'colibri',
    titolo: 'Il colibrì',
    testo: 'Il colibrì è un uccello piccolissimo che vive soltanto nelle Americhe. La specie più piccola, il colibrì ape di Cuba, è lunga appena 5 o 6 centimetri ed è l\'uccello più piccolo del mondo. Il colibrì è un campione di volo: può restare fermo a mezz\'aria come un elicottero ed è l\'unico uccello capace di volare anche all\'indietro. Per farlo batte le ali velocissimo, in alcune specie più di cinquanta volte al secondo; il ronzio che si sente è il motivo del suo nome in inglese, «uccello che ronza». Tutto questo movimento consuma moltissima energia. Il cuore di un colibrì può battere più di mille volte al minuto, e ogni giorno l\'uccellino deve mangiare circa metà del suo peso. Si nutre soprattutto del nettare dei fiori, che succhia con un becco lungo e sottile, e intanto trasporta il polline da un fiore all\'altro. Di notte, per risparmiare energia, cade in una specie di letargo leggero.',
    domande: [
      { d: 'Dove vivono i colibrì?', giusta: 'Solo nelle Americhe', altre: ['In tutto il mondo', 'Solo in Africa', 'In Europa e in Asia'] },
      { d: 'Cosa sa fare il colibrì che nessun altro uccello sa fare?', giusta: 'Volare all\'indietro', altre: ['Nuotare sott\'acqua', 'Volare di notte', 'Parlare'] },
      { d: 'Quanto mangia ogni giorno?', giusta: 'Circa metà del suo peso', altre: ['Un solo fiore', 'Il doppio del suo peso', 'Niente, beve soltanto'] },
      { d: 'Cosa fa di notte per risparmiare energia?', giusta: 'Cade in un letargo leggero', altre: ['Vola più piano', 'Mangia di più', 'Migra verso sud'] },
    ],
  },
];

// Tappa 7: parole per la caccia (scrematura).
export const PAROLE_CACCIA = [
  ['vulcano', ['vulcani', 'volcano', 'vulcanico', 'balcone']],
  ['pinguino', ['pinguini', 'pingue', 'puntino', 'pennino']],
  ['castello', ['castelli', 'cestello', 'coltello', 'cammello']],
  ['farfalla', ['farfalle', 'fanfara', 'falla', 'farina']],
  ['pianeta', ['pianete', 'pianta', 'pineta', 'planata']],
  ['1492', ['1429', '1942', '1294', '1491']],
  ['476', ['467', '674', '746', '486']],
  ['tartaruga', ['tartarughe', 'tartufo', 'tarantola', 'tartina']],
];
