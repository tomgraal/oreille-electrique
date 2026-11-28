'use strict';

/* =========================================================
   L'Oreille Électrique — entraînement de l'oreille à la guitare
   ========================================================= */

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const NOTES = ['Do', 'Do♯', 'Ré', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
const noteName = m => NOTES[((m % 12) + 12) % 12];

/* ---------- Matière musicale ---------- */

const INTERVALS = {
  // tune : début d'un air du domaine public, en [demi-tons depuis la 1re note de l'intervalle, durée en temps]
  // also : référence célèbre mais protégée, seulement citée
  m2: { s: 1,  name: 'Seconde mineure', short: '2m', hint: 'L’Ode à la joie (Mi-Mi-Fa)', also: 'Les Dents de la mer', alsoTune: { beat: 0.4, n: [[0,1.5],[1,1.5],[0,1],[1,1],[0,0.5],[1,0.5],[0,0.5],[1,0.5],[0,0.5],[1,0.5]] },
        tune: { beat: 0.42, n: [[0,1],[0,1],[1,1],[3,1],[3,1],[1,1],[0,1],[-2,2]] } },
  M2: { s: 2,  name: 'Seconde majeure', short: '2M', hint: 'Frère Jacques (« Frè-re »)',
        tune: { beat: 0.42, n: [[0,1],[2,1],[4,1],[0,1],[0,1],[2,1],[4,1],[0,2]] } },
  m3: { s: 3,  name: 'Tierce mineure',  short: '3m', hint: 'Greensleeves', also: 'Smoke on the Water', alsoTune: { beat: 0.32, n: [[[-5,0],1],[[-2,3],1],[[0,5],1.5],[null,0.5],[[-5,0],1],[[-2,3],1],[[1,6],0.5],[[0,5],2]] },
        tune: { beat: 0.3, n: [[0,1],[3,2],[5,1],[7,1.5],[8,0.5],[7,1],[5,2]] } },
  M3: { s: 4,  name: 'Tierce majeure',  short: '3M', hint: 'When the Saints Go Marching In',
        tune: { beat: 0.36, n: [[0,1],[4,1],[5,1],[7,4]] } },
  P4: { s: 5,  name: 'Quarte juste',    short: '4J', hint: 'La Marseillaise (« Allons en-fants »)',
        tune: { beat: 0.5, n: [[0,0.75],[0,0.25],[0,1],[5,1],[5,1],[7,1],[7,1],[12,1.5],[9,0.5],[5,2]] } },
  TT: { s: 6,  name: 'Triton',          short: '4+', hint: 'La Danse macabre de Saint-Saëns (minuit sonne, puis le violon du diable)', also: 'Les Simpson', alsoTune: { beat: 0.28, n: [[0,1.5],[4,1],[6,1],[9,0.5],[7,1.5],[4,1],[0,1],[-3,0.5],[-6,0.5],[-6,0.5],[-6,0.5],[-5,2]] },
        tune: { beat: 0.3, n: [[5,1],[5,1],[5,1],[5,1.5],[null,0.5],[[0,6],1],[null,1],[[0,6],1],[null,1],[[0,6],3]] } },
  P5: { s: 7,  name: 'Quinte juste',    short: '5J', hint: 'Ah ! vous dirai-je, maman', also: 'Star Wars', alsoTune: { beat: 0.55, n: [[-5,1/3],[-5,1/3],[-5,1/3],[0,2],[7,2],[5,1/3],[4,1/3],[2,1/3],[12,2],[7,1]] },
        tune: { beat: 0.42, n: [[0,1],[0,1],[7,1],[7,1],[9,1],[9,1],[7,2]] } },
  m6: { s: 8,  name: 'Sixte mineure',   short: '6m', hint: 'The Entertainer (le saut Mi → Do)', also: 'Love Story',
        tune: { beat: 0.3, n: [[-2,1],[-1,1],[0,1],[8,2],[0,1],[8,2],[0,1],[8,4]] } },
  M6: { s: 9,  name: 'Sixte majeure',   short: '6M', hint: 'My Bonnie Lies Over the Ocean',
        tune: { beat: 0.4, n: [[0,1],[9,1.5],[7,0.5],[5,1],[7,1],[5,1],[2,1],[0,1],[-3,2]] } },
  m7: { s: 10, name: 'Septième mineure', short: '7m', hint: 'Repère : une octave à qui il manque un ton (ex. Do → Si♭ → Do)', also: 'Star Trek', alsoTune: { beat: 0.5, n: [[0,1],[10,4]] },
        tune: { beat: 0.45, n: [[0,1],[10,2],[null,0.3],[0,1],[10,1],[12,3]] } },
  M7: { s: 11, name: 'Septième majeure', short: '7M', hint: 'Repère : la sensible, à un demi-ton de l’octave (ex. Do → Si → Do)', also: 'Take On Me', alsoTune: { beat: 0.32, n: [[0,1],[11,3]] },
        tune: { beat: 0.45, n: [[0,1],[11,2],[null,0.3],[0,1],[11,1],[12,3]] } },
  P8: { s: 12, name: 'Octave',          short: '8J', hint: 'Joyeux anniversaire (le saut de la 3e ligne)', also: 'Over the Rainbow', alsoTune: { beat: 0.45, n: [[0,2],[12,2],[11,1],[7,0.5],[9,0.5],[11,1],[12,1]] },
        tune: { beat: 0.42, n: [[0,0.75],[0,0.25],[12,1],[9,1],[5,1],[4,1],[2,2]] } },
};
const ALL_INT = Object.keys(INTERVALS);

// Voicings façon guitare : E = barré fondamentale corde de Mi, A = corde de La
const CHORDS = {
  maj:  { name: 'Majeur',      sym: '',     feel: 'lumineux, stable',              E: [0, 7, 12, 16, 19, 24], A: [0, 7, 12, 16, 19] },
  min:  { name: 'Mineur',      sym: 'm',    feel: 'sombre, mélancolique',          E: [0, 7, 12, 15, 19, 24], A: [0, 7, 12, 15, 19] },
  sus4: { name: 'Sus4',        sym: 'sus4', feel: 'suspendu, veut se résoudre',    E: [0, 7, 12, 17, 19, 24], A: [0, 7, 12, 17, 19] },
  sus2: { name: 'Sus2',        sym: 'sus2', feel: 'ouvert, aérien',                E: [0, 7, 12, 14, 19, 24], A: [0, 7, 12, 14, 19] },
  dim:  { name: 'Diminué',     sym: 'dim',  feel: 'tendu, inquiétant',             E: [0, 6, 12, 15],         A: [0, 6, 12, 15] },
  aug:  { name: 'Augmenté',    sym: 'aug',  feel: 'étrange, onirique',             E: [0, 4, 8, 12, 16],      A: [0, 4, 8, 12, 16] },
  dom7: { name: 'Septième',    sym: '7',    feel: 'bluesy, appelle la suite',      E: [0, 7, 10, 16, 19, 24], A: [0, 7, 10, 16, 19] },
  maj7: { name: 'Majeur 7',    sym: 'maj7', feel: 'doux, jazzy',                   E: [0, 11, 16, 19],        A: [0, 7, 11, 16, 19] },
  m7:   { name: 'Mineur 7',    sym: 'm7',   feel: 'mineur adouci, soul',           E: [0, 7, 10, 15, 19, 24], A: [0, 7, 10, 15, 19] },
};

const DEGREES = {
  I:   { off: 0, q: 'maj', sub: 'Tonique — la maison' },
  ii:  { off: 2, q: 'min', sub: 'Sous-dominante mineure' },
  iii: { off: 4, q: 'min', sub: 'Médiante, douce-amère' },
  IV:  { off: 5, q: 'maj', sub: 'Sous-dominante — on s’éloigne' },
  V:   { off: 7, q: 'maj', sub: 'Dominante — veut rentrer' },
  vi:  { off: 9, q: 'min', sub: 'Relatif mineur' },
};

const DIR_LABEL = { up: '↗ Montant', down: '↘ Descendant', harm: '⇅ Ensemble' };

/* ---------- Parcours ---------- */

const WORLDS = [
  {
    id: 'int', tag: 'Monde 1', name: 'Intervalles', type: 'interval', accent: '#ff8a3d',
    desc: 'Deux notes, une distance. La base de toute l’harmonie.',
    levels: [
      { title: 'Premiers pas',            set: ['P5', 'P8'], dir: 'up' },
      { title: 'La quarte s’invite',      set: ['P4', 'P5', 'P8'], dir: 'up' },
      { title: 'Majeur ou mineur ?',      set: ['m3', 'M3'], dir: 'up' },
      { title: 'Tierces & quinte',        set: ['m3', 'M3', 'P4', 'P5'], dir: 'up' },
      { title: 'Petits pas',              set: ['m2', 'M2', 'm3', 'M3'], dir: 'up' },
      { title: 'Les sixtes',              set: ['P5', 'm6', 'M6', 'P8'], dir: 'up' },
      { title: 'Septièmes & triton',      set: ['TT', 'm7', 'M7', 'P8'], dir: 'up' },
      { title: 'Grand huit montant',      set: ALL_INT, dir: 'up' },
      { title: 'Ça descend !',            set: ['m3', 'M3', 'P4', 'P5', 'P8'], dir: 'down' },
      { title: 'Toute la descente',       set: ALL_INT, dir: 'down' },
      { title: 'Notes ensemble',          set: ['m3', 'M3', 'P4', 'P5', 'P8'], dir: 'harm' },
      { title: 'Maître des intervalles',  set: ALL_INT, dir: 'mix' },
    ],
  },
  {
    id: 'acc', tag: 'Monde 2', name: 'Couleurs d’accords', type: 'chord', req: 'int-3', accent: '#ffcf5c',
    desc: 'Majeur, mineur, suspendu, septième… reconnais la couleur d’un accord gratté.',
    levels: [
      { title: 'Jour et nuit',       set: ['maj', 'min'] },
      { title: 'En suspens',         set: ['maj', 'min', 'sus4'] },
      { title: 'Les deux sus',       set: ['maj', 'min', 'sus2', 'sus4'] },
      { title: 'Côté obscur',        set: ['maj', 'min', 'dim', 'aug'] },
      { title: 'Trois septièmes',    set: ['dom7', 'maj7', 'm7'] },
      { title: 'Blues & soul',       set: ['maj', 'min', 'dom7', 'm7'] },
      { title: 'Le nuancier complet', set: Object.keys(CHORDS) },
    ],
  },
  {
    id: 'deg', tag: 'Monde 3', name: 'Fonctions', type: 'degree', req: 'acc-2', accent: '#7ed18c',
    desc: 'Une cadence pose la tonalité, puis un accord sonne : quel degré est-ce ?',
    levels: [
      { title: 'Maison ou tension ?', set: ['I', 'V'] },
      { title: 'Les trois piliers',   set: ['I', 'IV', 'V'] },
      { title: 'La touche mineure',   set: ['I', 'IV', 'V', 'vi'] },
      { title: 'Pop & jazz',          set: ['I', 'ii', 'IV', 'V', 'vi'] },
      { title: 'Toute la gamme',      set: ['I', 'ii', 'iii', 'IV', 'V', 'vi'] },
    ],
  },
];
const LEVELS = {};
WORLDS.forEach(w => w.levels.forEach((l, i) => {
  l.id = `${w.id}-${i}`; l.n = i; l.world = w; l.boss = i === w.levels.length - 1;
  l.total = l.boss ? 15 : 10;
  LEVELS[l.id] = l;
}));

const RANKS = [
  { xp: 0,    name: 'Débutant' },
  { xp: 150,  name: 'Gratteux du dimanche' },
  { xp: 500,  name: 'Apprenti' },
  { xp: 1200, name: 'Musicien de bar' },
  { xp: 2500, name: 'Musicien de studio' },
  { xp: 4500, name: 'Virtuose' },
  { xp: 8000, name: 'Oreille d’or' },
];

/* ---------- Sauvegarde ---------- */

const SAVE_KEY = 'oreille-electrique.v1';
const state = (() => {
  const def = { stars: {}, xp: 0, streak: 0, lastDay: null };
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (s && typeof s === 'object' && s.stars) return Object.assign(def, s);
  } catch (e) { /* stockage indisponible */ }
  return def;
})();
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) { /* tant pis */ } }

const dayStr = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
function currentStreak() {
  const today = dayStr(new Date());
  const y = new Date(); y.setDate(y.getDate() - 1);
  return (state.lastDay === today || state.lastDay === dayStr(y)) ? state.streak : 0;
}
function touchStreak() {
  const today = dayStr(new Date());
  if (state.lastDay === today) return;
  const y = new Date(); y.setDate(y.getDate() - 1);
  state.streak = state.lastDay === dayStr(y) ? state.streak + 1 : 1;
  state.lastDay = today;
}
function rankFor(xp) {
  let i = 0;
  while (i + 1 < RANKS.length && xp >= RANKS[i + 1].xp) i++;
  const cur = RANKS[i], next = RANKS[i + 1];
  const pct = next ? Math.round(100 * (xp - cur.xp) / (next.xp - cur.xp)) : 100;
  return { ...cur, next, pct, index: i };
}
const starsOf = id => state.stars[id] || 0;
// Mode test : ajouter ?tout à l'adresse pour ouvrir tous les niveaux (sans toucher à la progression)
const UNLOCK_ALL = new URLSearchParams(location.search).has('tout');
const worldUnlocked = w => UNLOCK_ALL || !w.req || starsOf(w.req) > 0;
const levelUnlocked = l => UNLOCK_ALL || (worldUnlocked(l.world) && (l.n === 0 || starsOf(l.world.levels[l.n - 1].id) > 0));

/* ---------- Moteur audio : guitare électrique en son clair ---------- */

const SILENT_WAV = 'data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';
const LOW = 40, HIGH = 84; // échantillons guitare Mi2 → Do6
const BANKS = { guitar: { lo: 40, hi: 84, dir: 'sons' }, piano: { lo: 36, hi: 96, dir: 'sons-piano' } };

const Amp = {
  ctx: null, banks: { guitar: {}, piano: {} }, inst: 'guitar', voices: new Set(),
  get buffers() { return this.banks[this.inst]; },

  async loadBank(inst, onProgress = () => {}) {
    const B = BANKS[inst], bank = this.banks[inst], c = this.ctx;
    const midis = []; for (let m = B.lo; m <= B.hi; m++) if (!bank[m]) midis.push(m);
    let done = 0;
    await Promise.all(midis.map(async m => {
      const r = await fetch(`${B.dir}/${m}.mp3`);
      if (!r.ok) throw new Error(`son ${m} introuvable`);
      const ab = await r.arrayBuffer();
      bank[m] = await new Promise((res, rej) => c.decodeAudioData(ab, res, rej));
      onProgress(++done / midis.length);
    }));
  },

  async setInstrument(inst, onProgress) {
    await this.loadBank(inst, onProgress);
    this.inst = inst;
  },

  // iOS : à appeler pendant le toucher. Fait passer la session audio en mode « lecture »
  // (sinon l'interrupteur silencieux de l'iPhone coupe tout) et réveille le contexte audio.
  wake() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* non géré */ }
    if (!this.keepAlive) {
      const a = this.keepAlive = document.createElement('audio');
      a.src = SILENT_WAV; a.loop = true; a.setAttribute('playsinline', ''); a.setAttribute('x-webkit-airplay', 'deny');
      a.preload = 'auto';
    }
    if (this.keepAlive.paused) { const p = this.keepAlive.play(); if (p && p.catch) p.catch(() => {}); }
    if (this.ctx && this.ctx.state !== 'running') { const p = this.ctx.resume(); if (p && p.catch) p.catch(() => {}); }
    if (this.ctx && !this.primed) { // un échantillon muet pour « déverrouiller » WebKit
      const b = this.ctx.createBuffer(1, 1, 22050), s = this.ctx.createBufferSource();
      s.buffer = b; s.connect(this.ctx.destination); s.start(0); this.primed = true;
    }
  },

  async init(onProgress) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (this.ready) return;
    const c = this.ctx = this.ctx || new AC();
    this.wake();
    this.out = c.createGain(); this.out.gain.value = 0.9;
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = 0.005; comp.release.value = 0.2;
    // Un peu de corps « ampli » + une reverb de spring imaginaire
    const body = c.createBiquadFilter(); body.type = 'peaking'; body.frequency.value = 220; body.Q.value = 0.8; body.gain.value = 2;
    const air = c.createBiquadFilter(); air.type = 'highshelf'; air.frequency.value = 4500; air.gain.value = -3;
    this.bus = c.createGain();
    const verb = c.createConvolver(); verb.buffer = this.impulse(1.9, 2.6);
    const wet = c.createGain(); wet.gain.value = 0.2;
    this.bus.connect(body); body.connect(air);
    air.connect(comp); air.connect(verb); verb.connect(wet); wet.connect(comp);
    comp.connect(this.out); this.out.connect(c.destination);

    const inst = state.instrument === 'piano' ? 'piano' : 'guitar';
    await this.setInstrument(inst, onProgress);
    this.ready = true;
  },

  impulse(seconds, decay) {
    const c = this.ctx, len = Math.floor(c.sampleRate * seconds);
    const buf = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  },

  get now() { return this.ctx.currentTime; },
  resume() { this.wake(); },

  note(midi, when = 0, dur = 2.4, vel = 0.8) {
    const c = this.ctx, t = Math.max(when, c.currentTime);
    const B = BANKS[this.inst], s = Math.min(B.hi, Math.max(B.lo, midi));
    const src = c.createBufferSource();
    src.buffer = this.buffers[s];
    src.playbackRate.value = Math.pow(2, (midi - s) / 12);
    const g = c.createGain();
    g.gain.setValueAtTime(vel, t);
    g.gain.setTargetAtTime(0, t + dur, 0.09);
    src.connect(g); g.connect(this.bus);
    src.start(t); src.stop(t + dur + 0.6);
    const v = { src, g };
    this.voices.add(v);
    src.onended = () => this.voices.delete(v);
  },

  strum(notes, when = 0, dur = 2.6, spacing = 0.024, vel = 0.62) {
    if (this.inst === 'piano') { spacing = Math.min(spacing, 0.004); vel *= 0.9; } // accord plaqué
    notes.forEach((m, i) => this.note(m, when + i * spacing, dur - i * spacing, vel * (1 - i * 0.03)));
  },

  stopAll() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    for (const v of this.voices) {
      try {
        v.g.gain.cancelScheduledValues(t);
        v.g.gain.setTargetAtTime(0, t, 0.025);
        v.src.stop(t + 0.15);
      } catch (e) { /* déjà arrêté */ }
    }
    this.voices.clear();
  },

  sfx(kind) {
    const c = this.ctx, t = c.currentTime + 0.01;
    const blip = (f, at, d, type = 'sine', v = 0.12) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t + at);
      g.gain.setValueAtTime(0, t + at);
      g.gain.linearRampToValueAtTime(v, t + at + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + at + d);
      o.connect(g); g.connect(this.out); o.start(t + at); o.stop(t + at + d + 0.05);
    };
    if (kind === 'ok') { blip(880, 0, 0.18); blip(1318.5, 0.08, 0.3); }
    else if (kind === 'ko') { blip(196, 0, 0.25, 'triangle', 0.16); blip(155.6, 0.12, 0.35, 'triangle', 0.16); }
    else if (kind === 'combo') { [880, 1108.7, 1318.5, 1760].forEach((f, i) => blip(f, i * 0.06, 0.22, 'sine', 0.09)); }
  },
};

/* ---------- Questions : génération et lecture ---------- */

function voicing(root, q) {
  const sh = root < 45 ? CHORDS[q].E : CHORDS[q].A;
  return sh.map(o => root + o);
}
function fitRoot(r) { while (r > 52) r -= 12; while (r < 40) r += 12; return r; }

function makeQuestion(level, avoid) {
  const set = level.set;
  let key, tries = 0;
  do { key = pick(set); tries++; } while (avoid && avoid.length >= 2 && avoid.every(k => k === key) && tries < 20);
  const type = level.world.type;
  if (type === 'interval') {
    const dir = level.dir === 'mix' ? pick(['up', 'down', 'harm']) : level.dir;
    const anchor = dir === 'down' ? rand(57, 76) : rand(45, 64);
    return { type, key, dir, anchor };
  }
  if (type === 'chord') return { type, key, root: rand(40, 52) };
  return { type, key, tonic: rand(40, 47) };
}

function intervalNotes(q, key) {
  const s = INTERVALS[key].s;
  return q.dir === 'down' ? [q.anchor, q.anchor - s] : [q.anchor, q.anchor + s];
}

// Joue la question (ou une variante avec une autre réponse) ; renvoie la durée en secondes
function playQ(q, key = q.key, context = true) {
  Amp.resume(); Amp.stopAll();
  const t = Amp.now + 0.05;
  if (q.type === 'interval') {
    const [a, b] = intervalNotes(q, key);
    if (q.dir === 'harm') { Amp.note(a, t, 2.6, 0.75); Amp.note(b, t + 0.012, 2.6, 0.7); return 2.2; }
    Amp.note(a, t, 1.1, 0.8); Amp.note(b, t + 0.85, 2.2, 0.8); return 2.6;
  }
  if (q.type === 'chord') { Amp.strum(voicing(q.root, key), t); return 2.4; }
  // degré : cadence I–IV–V–I puis l'accord mystère
  const chordOf = (deg) => voicing(fitRoot(q.tonic + DEGREES[deg].off), DEGREES[deg].q);
  let at = t;
  if (context) {
    for (const d of ['I', 'IV', 'V', 'I']) { Amp.strum(chordOf(d), at, 0.75, 0.016, 0.5); at += 0.62; }
    at += 0.55;
  } else {
    Amp.strum(chordOf('I'), at, 0.8, 0.016, 0.5); at += 0.95;
  }
  Amp.strum(chordOf(key), at, 2.6);
  return at - t + 2.2;
}

// Joue le début de l'air associé, en partant de la note grave de l'intervalle
function playTune(key, root, which = 'tune') {
  const tune = INTERVALS[key][which]; if (!tune) return 0;
  Amp.resume(); Amp.stopAll();
  let t = Amp.now + 0.05;
  for (const [off, d] of tune.n) {
    const len = d * tune.beat * 0.95 + 0.25;
    if (Array.isArray(off)) off.forEach((o, i) => Amp.note(root + o, t + i * 0.012, len, 0.62)); // double corde
    else if (off !== null) Amp.note(root + off, t, len, 0.75);                                    // null = silence
    t += d * tune.beat;
  }
  return t - Amp.now + 0.6;
}

function hintHTML(key, root) {
  const I = INTERVALS[key];
  const mark = I.hint.startsWith('Repère');
  return `${mark ? I.hint : `Astuce : « ${I.hint} »`}` +
    (I.tune ? ` <button class="tune-btn" data-tune="${key}" data-root="${root}">▶ Écouter ${mark ? 'le repère' : 'l’air'}</button>` : '') +
    (I.alsoTune ? ` <em>ou</em> <button class="tune-btn" data-tune="${key}" data-which="alsoTune" data-root="${root}">▶ ${I.also}</button>`
      : I.also ? ` <em>(ou : ${I.also})</em>` : '');
}
function bindTunes(el) {
  $$('[data-tune]', el).forEach(b => b.addEventListener('click', e => {
    e.stopPropagation();
    playing(playTune(b.dataset.tune, +b.dataset.root, b.dataset.which || 'tune'));
  }));
}

function optionsFor(level) {
  const type = level.world.type;
  let keys = [...level.set];
  if (type === 'interval') keys.sort((a, b) => INTERVALS[a].s - INTERVALS[b].s);
  return keys.map(k => {
    if (type === 'interval') return { key: k, name: INTERVALS[k].name, sub: INTERVALS[k].short };
    if (type === 'chord') return { key: k, name: CHORDS[k].name, sub: CHORDS[k].feel };
    return { key: k, name: k, sub: DEGREES[k].sub };
  });
}

/* ---------- Écrans ---------- */

function show(id) {
  $$('.screen').forEach(s => s.classList.toggle('active', s.id === id));
  window.scrollTo(0, 0);
}

let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
}

function confetti(n = 70) {
  const colors = ['#ff8a3d', '#ffcf5c', '#7ed18c', '#f1e6d0', '#ff6b5e'];
  for (let i = 0; i < n; i++) {
    const c = document.createElement('i');
    c.className = 'confetti';
    c.style.left = Math.random() * 100 + 'vw';
    c.style.background = pick(colors);
    c.style.animationDuration = (1.8 + Math.random() * 1.8) + 's';
    c.style.animationDelay = Math.random() * 0.4 + 's';
    c.style.borderRadius = Math.random() < 0.5 ? '50%' : '2px';
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 4200);
  }
}

const ICON = {
  circle: '<svg viewBox="0 0 48 32" aria-hidden="true"><circle cx="24" cy="16" r="14" fill="none" stroke="#5a4733" stroke-width="5"/><path d="M24 2a14 14 0 0 1 12.1 7" fill="none" stroke="#ff8a3d" stroke-width="5"/><path d="M36.1 9a14 14 0 0 1 0 14" fill="none" stroke="#ffcf5c" stroke-width="5"/><circle cx="24" cy="16" r="5" fill="#f1e6d0"/></svg>',
  neck: '<svg viewBox="0 0 48 24" aria-hidden="true"><rect x="2" y="3" width="44" height="18" rx="2" fill="#3a2a1c"/><g stroke="#b9ad97" stroke-width="1.2"><path d="M12 3v18M21 3v18M29 3v18M36 3v18M42 3v18"/></g><g stroke="#f1e6d0" stroke-width=".8"><path d="M2 6h44M2 9.6h44M2 13.2h44M2 16.8h44"/></g><circle cx="16.5" cy="9.6" r="3" fill="#ff8a3d"/><circle cx="25" cy="16.8" r="3" fill="#7ed18c"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>',
  heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#ff6b5e" d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z"/></svg>',
  flame: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 2s5 4.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 1-3.5S9 11 11 11c0-4 1-9 1-9z"/></svg>',
  lock: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M7 10V7a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zm2 0h6V7a3 3 0 0 0-6 0z"/></svg>',
};
const starRow = n => [0, 1, 2].map(i => `<span class="${i < n ? 'on' : ''}">★</span>`).join('');

/* ---------- Accueil ---------- */

function renderHome() {
  const r = rankFor(state.xp);
  const allLevels = Object.values(LEVELS);
  const total = allLevels.reduce((a, l) => a + starsOf(l.id), 0);
  const nextLevel = allLevels.find(l => levelUnlocked(l) && starsOf(l.id) === 0);

  $('#home').innerHTML = `
    <header class="top">
      <div class="brand">
        <img src="icon.svg" alt="">
        <div><h1>L'Oreille <span>Électrique</span></h1><p>Entraîne ton oreille, un accord à la fois.</p></div>
      </div>
      <div class="top-right">${UNLOCK_ALL ? '<span class="badge test-badge">🔓 Mode test</span>' : ''}${instrumentToggleHTML()}</div>
    </header>
    <div class="stats">
      <div class="stat">
        <div class="rank-row"><span class="value">${r.name}</span><span class="xp-num">${state.xp} XP${r.next ? ` / ${r.next.xp}` : ''}</span></div>
        <div class="xpbar"><i style="width:${r.pct}%"></i></div>
      </div>
      <div class="stat"><span class="label">Série</span><span class="value"><span class="flame">${ICON.flame}</span>${currentStreak()} j</span></div>
      <div class="stat"><span class="label">Étoiles</span><span class="value"><span class="star-ico">★</span>${total}/${allLevels.length * 3}</span></div>
    </div>
    <button class="lab-card" id="openlab">
      <span class="lab-ico">${ICON.neck}</span>
      <span class="lab-txt"><b>${isPiano() ? 'Atelier du clavier' : 'Atelier du manche'}</b><span>Intervalles et gammes (pentas, blues, modes) à voir et à écouter ${isPiano() ? 'au piano' : 'sur la guitare'}. Sans score, sans vies.</span></span>
      <span class="lab-arrow">→</span>
    </button>
    <button class="lab-card" id="openharmo">
      <span class="lab-ico">${ICON.circle}</span>
      <span class="lab-txt"><b>Harmonie</b><span>Cycle des quintes, progressions par style avec playbacks en boucle, système Nashville.</span></span>
      <span class="lab-arrow">→</span>
    </button>
    ${WORLDS.map(w => {
      const unlocked = worldUnlocked(w);
      const ws = w.levels.reduce((a, l) => a + starsOf(l.id), 0);
      const req = w.req && LEVELS[w.req];
      return `
      <section class="world ${unlocked ? '' : 'locked'}" style="--accent:${w.accent}">
        <div class="world-head">
          <div><div class="world-tag">${w.tag}</div><h2>${w.name}</h2><p class="world-desc">${w.desc}</p></div>
          <div class="world-stars"><b>★ ${ws}</b>/${w.levels.length * 3}</div>
        </div>
        ${unlocked ? '' : `<div class="lock-note">${ICON.lock} Termine « ${req.title} » (${req.world.name}) pour ouvrir ce monde.</div>`}
        <div class="levels">
          ${w.levels.map(l => {
            const ok = levelUnlocked(l);
            const cls = ['level', l.boss ? 'boss' : '', nextLevel === l ? 'next' : ''].join(' ');
            return `<button class="${cls}" data-level="${l.id}" ${ok ? '' : 'disabled'}>
              <span class="num"><span>${String(l.n + 1).padStart(2, '0')}</span></span>
              <span class="ttl">${l.title}</span>
              <span class="stars">${ok ? starRow(starsOf(l.id)) : ICON.lock}</span>
            </button>`;
          }).join('')}
        </div>
      </section>`;
    }).join('')}
    <footer class="credits">
      Sons : guitare électrique claire et piano à queue du soundfont FluidR3 GM (Frank Wen, licence MIT),
      via <a href="https://github.com/gleitz/midi-js-soundfonts" target="_blank" rel="noopener">midi-js-soundfonts</a>.<br>
      Ta progression est enregistrée dans ce navigateur. <button id="reset">Tout remettre à zéro</button>
    </footer>`;

  $$('#home [data-level]').forEach(b => b.addEventListener('click', () => startLevel(LEVELS[b.dataset.level])));
  $('#openlab').addEventListener('click', openLab);
  bindInstrumentToggle(renderHome);
  $('#openharmo').addEventListener('click', () => openHarmo());
  $('#reset').addEventListener('click', () => {
    if (!confirm('Effacer toute ta progression ?')) return;
    state.stars = {}; state.xp = 0; state.streak = 0; state.lastDay = null; save(); renderHome();
  });
}

/* ---------- Partie ---------- */

let G = null;

function startLevel(level) {
  Amp.resume();
  G = {
    level, phase: 'intro', q: 0, total: level.total, hearts: 3, correct: 0,
    combo: 0, maxCombo: 0, score: 0, results: [], current: null, recent: [], answered: false,
    preview: makeQuestion(level),
  };
  renderGame();
  show('game');
}

function renderGame() {
  const l = G.level, w = l.world;
  const opts = optionsFor(l);
  const cols = opts.length <= 2 ? 2 : opts.length === 4 ? 2 : opts.length <= 6 ? 3 : 3;
  $('#game').style.setProperty('--accent', w.accent);
  $('#game').innerHTML = `
    <div class="gbar">
      <button class="icon-btn" id="quit" aria-label="Quitter">×</button>
      <div class="progress" id="progress"></div>
      <div class="hearts" id="hearts"></div>
    </div>
    <div class="stage">
      <div class="lvl-title"><span>${w.tag} · ${w.name} · ${l.boss ? 'Boss' : 'Niveau ' + (l.n + 1)}</span><h2>${l.title}</h2></div>
      <div class="play-wrap" id="playwrap" hidden>
        <button class="play" id="play" aria-label="Réécouter (Espace)">${ICON.play}</button>
        <div class="badges"><span class="badge" id="dir" hidden></span><span class="combo" id="combo" hidden></span></div>
      </div>
      <p class="prompt" id="prompt"></p>
      <div class="options" id="options" style="--cols:${cols}">
        ${opts.map((o, i) => `<button class="opt" data-key="${o.key}"><kbd>${'1234567890-='[i]}</kbd><span class="o-txt"><span class="o-name">${o.name}</span><span class="o-sub">${o.sub}</span></span></button>`).join('')}
      </div>
      <p class="kbd-hint" id="kbdhint" hidden>Espace : réécouter · 1–9 : répondre · Entrée : continuer</p>
    </div>
    <div class="feedback" id="feedback"><div class="fb-inner"><div class="fb-text"><div class="fb-title" id="fbtitle"></div><div class="fb-detail" id="fbdetail"></div></div><button class="btn primary big" id="next">Continuer</button></div></div>`;

  $('#quit').addEventListener('click', quitGame);
  $('#play').addEventListener('click', replay);
  $('#next').addEventListener('click', onNext);
  $$('#options .opt').forEach(b => b.addEventListener('click', () => onOption(b.dataset.key)));
  updateBar();
  renderIntro();
}

function renderIntro() {
  const l = G.level, type = l.world.type;
  const what = type === 'interval'
    ? (l.dir === 'mix' ? 'Montants, descendants ou joués ensemble : tout y passe.' : `Intervalles ${({ up: 'montants', down: 'descendants', harm: 'joués ensemble' })[l.dir]}.`)
    : type === 'chord' ? (isPiano() ? 'Chaque accord est joué au piano.' : 'Chaque accord est gratté sur une guitare en son clair.')
      : 'Tu entendras d’abord la cadence I–IV–V–I, puis l’accord à reconnaître.';
  $('#prompt').innerHTML = `<b>Échauffement.</b> Touche chaque réponse pour l’écouter. ${what}`;
  $$('#options .opt').forEach(b => b.classList.remove('heard'));
  $('#fbtitle').textContent = `${G.total} questions, 3 vies`;
  $('#fbdetail').innerHTML = '<em>Chaque vie restante à la fin = une étoile.</em>';
  $('#next').textContent = 'C’est parti !';
  const fb = $('#feedback'); fb.className = 'feedback show';
}

function updateBar() {
  const segs = [];
  for (let i = 0; i < G.total; i++) {
    const r = G.results[i];
    segs.push(`<i class="${r === true ? 'ok' : r === false ? 'ko' : (i === G.q && G.phase === 'play' ? 'cur' : '')}"></i>`);
  }
  $('#progress').innerHTML = segs.join('');
  $('#hearts').innerHTML = [0, 1, 2].map(i => `<span class="${i < G.hearts ? '' : 'lost'}">${ICON.heart}</span>`).join('');
}

let playTimer;
function playing(sec) {
  const b = $('#play'); if (!b) return;
  b.classList.add('playing');
  clearTimeout(playTimer);
  playTimer = setTimeout(() => b.classList.remove('playing'), sec * 1000);
}

function nextQuestion() {
  G.phase = 'play'; G.answered = false;
  G.current = makeQuestion(G.level, G.recent.slice(-2));
  G.recent.push(G.current.key);
  $('#feedback').className = 'feedback';
  $('#playwrap').hidden = false;
  $('#kbdhint').hidden = false;
  const q = G.current;
  const dir = $('#dir');
  if (q.type === 'interval' && G.level.dir === 'mix') { dir.hidden = false; dir.textContent = DIR_LABEL[q.dir]; } else dir.hidden = true;
  $('#prompt').textContent = q.type === 'interval' ? 'Quel intervalle entends-tu ?' : q.type === 'chord' ? 'Quelle couleur d’accord ?' : 'Quel degré joue après la cadence ?';
  $$('#options .opt').forEach(b => { b.className = 'opt'; });
  updateBar();
  playing(playQ(q));
}

function replay() {
  if (G.phase !== 'play') return;
  playing(playQ(G.current));
}

function onOption(key) {
  if (G.phase === 'intro') {
    const b = $(`#options .opt[data-key="${key}"]`);
    $$('#options .opt').forEach(x => x.classList.toggle('heard', x === b));
    G.preview = makeQuestion(G.level);
    G.preview.key = key;
    if (G.preview.type === 'interval' && G.level.dir === 'mix') G.preview.dir = 'up';
    playQ(G.preview, key);
    if (G.preview.type === 'interval') {
      const p = $('#prompt');
      p.innerHTML = `<b>${INTERVALS[key].name}</b> · ${G.preview.dir === 'down' ? `Astuce (en montant) : « ${INTERVALS[key].hint} »` : hintHTML(key, G.preview.anchor)}`;
      bindTunes(p);
    }
    return;
  }
  if (G.phase !== 'play') return;
  if (G.answered) { // comparaison libre après la réponse
    playing(playQ(G.current, key, false));
    $$('#options .opt').forEach(x => x.classList.toggle('heard', x.dataset.key === key && !x.classList.contains('correct') && !x.classList.contains('wrong')));
    return;
  }
  answer(key);
}

function answer(key) {
  const q = G.current, ok = key === q.key;
  G.answered = true;
  G.results[G.q] = ok;
  $$('#options .opt').forEach(b => {
    if (b.dataset.key === q.key) b.classList.add('correct');
    else if (b.dataset.key === key) b.classList.add('wrong');
    else b.classList.add('faded');
  });

  const comboEl = $('#combo');
  if (ok) {
    G.correct++; G.combo++; G.maxCombo = Math.max(G.maxCombo, G.combo);
    G.score += 100 + 20 * Math.min(G.combo - 1, 10);
    if (G.combo >= 2) {
      comboEl.hidden = false; comboEl.textContent = `Combo ×${G.combo}`;
      comboEl.classList.remove('pop'); void comboEl.offsetWidth; comboEl.classList.add('pop');
    }
    Amp.sfx(G.combo > 0 && G.combo % 5 === 0 ? 'combo' : 'ok');
  } else {
    G.combo = 0; comboEl.hidden = true;
    G.hearts--;
    Amp.sfx('ko');
  }
  updateBar();
  if (!ok) { const hs = $$('#hearts span'); if (hs[G.hearts]) hs[G.hearts].classList.add('lose'); }

  const [title, detail] = explain(q, ok);
  $('#fbtitle').textContent = title;
  $('#fbdetail').innerHTML = detail;
  bindTunes($('#fbdetail'));
  $('#next').textContent = G.hearts <= 0 ? 'Voir le résultat' : (G.q + 1 >= G.total ? 'Terminer' : 'Continuer');
  $('#feedback').className = `feedback show ${ok ? 'ok' : 'ko'}`;
  G.phase = 'play';
}

const PRAISE = ['Bien joué !', 'Exact !', 'Oreille affûtée !', 'Pile poil !', 'Joli !', 'Ça sonne juste !', 'Bravo !'];

function explain(q, ok) {
  const compare = ok ? '' : '<br><em>Touche les réponses pour comparer avec le même point de départ.</em>';
  if (q.type === 'interval') {
    const I = INTERVALS[q.key], [a, b] = intervalNotes(q, q.key);
    const head = ok ? `${pick(PRAISE)} ${I.name}` : `C’était : ${I.name}`;
    const hint = q.dir === 'down' ? '' : ` · ${hintHTML(q.key, a)}`;
    return [head, `${noteName(a)} → ${noteName(b)}${hint}${compare}`];
  }
  if (q.type === 'chord') {
    const C = CHORDS[q.key];
    return [ok ? `${pick(PRAISE)} ${C.name}` : `C’était : ${C.name}`, `${noteName(q.root)}${C.sym} — ${C.feel}${compare}`];
  }
  const D = DEGREES[q.key];
  const root = q.tonic + D.off;
  return [ok ? `${pick(PRAISE)} Degré ${q.key}` : `C’était : ${q.key}`,
    `${D.sub} · en ${noteName(q.tonic)} majeur, c’est ${noteName(root)}${CHORDS[D.q].sym}${compare}`];
}

function onNext() {
  if (G.phase === 'intro') { Amp.stopAll(); nextQuestion(); return; }
  if (!G.answered) return;
  if (G.hearts <= 0) return finish(false);
  G.q++;
  if (G.q >= G.total) return finish(true);
  nextQuestion();
}

function quitGame() {
  Amp.stopAll();
  G = null;
  renderHome(); show('home');
}

/* ---------- Résultat ---------- */

function finish(won) {
  Amp.stopAll();
  const l = G.level;
  const stars = won ? G.hearts : 0;
  const before = rankFor(state.xp);
  const prevStars = starsOf(l.id);
  const firstClear = won && prevStars === 0;
  let xp = Math.round(G.score / 10) + (won ? stars * 15 : 0) + (firstClear ? 30 : 0);
  if (!won) xp = Math.round(xp / 2);
  state.xp += xp;
  if (stars > prevStars) state.stars[l.id] = stars;
  touchStreak();
  save();
  const after = rankFor(state.xp);

  const nextL = l.world.levels[l.n + 1];
  const titles = won
    ? (stars === 3 ? ['Sans faute !', 'Tu as l’oreille absolue… ou presque.'] : stars === 2 ? ['Niveau réussi !', 'Une seule fausse note.'] : ['Ça passe !', 'Rejoue pour décrocher plus d’étoiles.'])
    : ['Ampli grillé…', 'Plus de vies. Réécoute l’échauffement et retente ta chance !'];

  // Monde débloqué ?
  const unlockedWorld = firstClear && WORLDS.find(w => w.req === l.id);

  $('#result').innerHTML = `
    <div class="big-stars">${[0, 1, 2].map(i => ICON.star.replace('<svg', `<svg class="${i < stars ? 'on' : ''}"`)).join('')}</div>
    <h2>${titles[0]}</h2>
    <p class="sub">${titles[1]}</p>
    <div class="res-stats">
      <div class="stat"><span class="label">Justes</span><span class="value">${G.correct}/${G.results.length}</span></div>
      <div class="stat"><span class="label">Meilleur combo</span><span class="value">×${G.maxCombo}</span></div>
      <div class="stat"><span class="label">XP</span><span class="value">+${xp}</span></div>
    </div>
    <div class="res-actions">
      <button class="btn" id="r-map">Carte</button>
      <button class="btn ${won && nextL ? '' : 'primary'}" id="r-again">Rejouer</button>
      ${won && nextL ? '<button class="btn primary" id="r-next">Niveau suivant →</button>' : ''}
    </div>`;
  show('result');
  $('#r-map').addEventListener('click', () => { renderHome(); show('home'); });
  $('#r-again').addEventListener('click', () => startLevel(l));
  if ($('#r-next')) $('#r-next').addEventListener('click', () => startLevel(nextL));

  if (won) {
    setTimeout(() => celebrate(stars), 200);
    if (stars === 3) confetti();
  }
  if (after.index > before.index) setTimeout(() => toast(`Nouveau rang : ${after.name} !`), 900);
  else if (unlockedWorld) setTimeout(() => toast(`${unlockedWorld.tag} débloqué : ${unlockedWorld.name} !`), 900);
}

// Petit arpège de victoire, une note par étoile
function celebrate(stars) {
  Amp.resume();
  const t = Amp.now + 0.05;
  const notes = [64, 68, 71, 76];
  for (let i = 0; i <= stars; i++) Amp.note(notes[i], t + i * 0.25, i === stars ? 2.5 : 0.6, 0.6);
}

/* ---------- Atelier du manche ---------- */

const TUNING = [64, 59, 55, 50, 45, 40];                     // corde 1 (Mi aigu) → corde 6 (Mi grave)
const STRING_NAMES = ['Mi aigu', 'Si', 'Sol', 'Ré', 'La', 'Mi grave'];
const FRETS = 17;
const NECK = { W: 1100, H: 240, nut: 62, top: 26, bottom: 26 };
const LAB = { mode: 'int', key: 'm3', dir: 'up', sel: null, names: false };

function fretX(n) { // espacement réaliste des frettes
  const k = 1 - Math.pow(2, -FRETS / 12);
  return NECK.nut + (NECK.W - 12 - NECK.nut) * (1 - Math.pow(2, -n / 12)) / k;
}
const fretCenter = f => f === 0 ? NECK.nut / 2 : (fretX(f - 1) + fretX(f)) / 2;
const stringY = s => NECK.top + s * (NECK.H - NECK.top - NECK.bottom) / 5;

function openLab() {
  Amp.resume();
  if (typeof leaveHarmo === 'function') leaveHarmo();
  LAB.mode = LAB.mode || 'int';
  renderLab();
  show('lab');
}

function renderLab() {
  const isInt = LAB.mode === 'int';
  $('#lab').innerHTML = `
    <header class="top">
      <div class="brand">
        <button class="icon-btn" id="labback" aria-label="Retour">←</button>
        <div><h1>${isPiano() ? 'Atelier du clavier' : 'Atelier du manche'}</h1><p>${isInt ? (isPiano() ? 'Choisis un intervalle, puis touche une touche du clavier.' : 'Choisis un intervalle, puis touche une case du manche.') : (isPiano() ? 'Choisis une gamme et une tonalité.' : 'Choisis une gamme, une tonalité et une position.')}</p></div>
      </div>
      ${instrumentToggleHTML()}
    </header>
    <div class="tabs" role="tablist">
      <button role="tab" data-mode="int" class="${isInt ? 'on' : ''}">Intervalles</button>
      <button role="tab" data-mode="scale" class="${isInt ? '' : 'on'}">Gammes</button>
    </div>
    ${isInt ? `
    <div class="chips" id="labchips">
      ${ALL_INT.map(k => `<button class="chip ${k === LAB.key ? 'on' : ''}" data-int="${k}"><b>${INTERVALS[k].short}</b> ${INTERVALS[k].name}</button>`).join('')}
    </div>
    <div class="lab-tools">
      <div class="seg" role="group" aria-label="Sens">
        <button data-dir="up" class="${LAB.dir === 'up' ? 'on' : ''}">↗ Montant</button>
        <button data-dir="down" class="${LAB.dir === 'down' ? 'on' : ''}">↘ Descendant</button>
      </div>
      <label class="toggle"><input type="checkbox" id="labnames" ${LAB.names ? 'checked' : ''}> Noms des notes</label>
    </div>` : scaleControlsHTML()}
    <div class="neck-wrap"><svg id="neck" viewBox="0 0 ${NECK.W} ${NECK.H + 22}" role="img" aria-label="Manche de guitare"></svg></div>
    <div class="lab-info" id="labinfo"></div>`;

  $('#labback').addEventListener('click', () => { Amp.stopAll(); stopScaleAnim(); renderHome(); show('home'); });
  bindInstrumentToggle(renderLab);
  $$('.tabs [data-mode]').forEach(b => b.addEventListener('click', () => {
    if (LAB.mode === b.dataset.mode) return;
    Amp.stopAll(); stopScaleAnim();
    LAB.mode = b.dataset.mode; renderLab();
  }));
  if (isInt) {
    $$('#labchips .chip').forEach(b => b.addEventListener('click', () => {
      LAB.key = b.dataset.int;
      $$('#labchips .chip').forEach(x => x.classList.toggle('on', x === b));
      updateLab(true);
    }));
    $$('[data-dir]').forEach(b => b.addEventListener('click', () => {
      LAB.dir = b.dataset.dir;
      $$('[data-dir]').forEach(x => x.classList.toggle('on', x === b));
      updateLab(true);
    }));
    $('#labnames').addEventListener('change', e => { LAB.names = e.target.checked; drawNeck(); });
  } else bindScaleControls();
  drawNeck();
  updateLab(false);
}

function drawNeck() {
  if (isPiano()) return drawKeyboard();
  $('#neck').classList.remove('piano');
  const { W, H } = NECK, x0 = NECK.nut;
  const yTop = stringY(0) - 14, yBot = stringY(5) + 14;
  let g = `
    <defs>
      <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b2a1b"/><stop offset=".5" stop-color="#2e2015"/><stop offset="1" stop-color="#3b2a1b"/></linearGradient>
    </defs>
    <rect x="${x0}" y="${yTop}" width="${W - x0 - 4}" height="${yBot - yTop}" rx="4" fill="url(#wood)"/>`;
  // repères (incrustations)
  for (const f of [3, 5, 7, 9, 15, 17]) g += `<circle cx="${fretCenter(f)}" cy="${(yTop + yBot) / 2}" r="6" fill="#4a3826"/>`;
  g += `<circle cx="${fretCenter(12)}" cy="${(stringY(1) + stringY(2)) / 2}" r="6" fill="#4a3826"/><circle cx="${fretCenter(12)}" cy="${(stringY(3) + stringY(4)) / 2}" r="6" fill="#4a3826"/>`;
  // sillet + frettes
  g += `<rect x="${x0 - 5}" y="${yTop}" width="7" height="${yBot - yTop}" rx="2" fill="#e9dcc2"/>`;
  for (let f = 1; f <= FRETS; f++) g += `<rect x="${fretX(f) - 1.5}" y="${yTop}" width="3" height="${yBot - yTop}" fill="#9c9483"/>`;
  // numéros de case
  for (let f = 1; f <= FRETS; f++) g += `<text x="${fretCenter(f)}" y="${H + 14}" class="fretnum">${f}</text>`;
  // cordes
  for (let s = 0; s < 6; s++) {
    const w = 1 + s * 0.45;
    g += `<line x1="46" x2="${W - 4}" y1="${stringY(s)}" y2="${stringY(s)}" stroke="${s < 2 ? '#e6e1d6' : '#cdbb94'}" stroke-width="${w}"/>`;
    g += `<rect x="6" y="${stringY(s) - 9}" width="40" height="18" rx="9" fill="var(--bg)"/><text x="26" y="${stringY(s) + 4}" class="strname">${noteName(TUNING[s])}</text>`;
  }
  // noms de toutes les notes
  if (LAB.names && LAB.mode === 'int') for (let s = 0; s < 6; s++) for (let f = 1; f <= FRETS; f++)
    g += `<text x="${fretCenter(f)}" y="${stringY(s) + 4}" class="allname">${noteName(TUNING[s] + f)}</text>`;
  // zones cliquables
  for (let s = 0; s < 6; s++) for (let f = 0; f <= FRETS; f++) {
    const xa = f === 0 ? 0 : fretX(f - 1), xb = f === 0 ? x0 - 5 : fretX(f);
    const ya = s === 0 ? 0 : (stringY(s - 1) + stringY(s)) / 2, yb = s === 5 ? H : (stringY(s) + stringY(s + 1)) / 2;
    g += `<rect class="hit" data-s="${s}" data-f="${f}" x="${xa}" y="${ya}" width="${xb - xa}" height="${yb - ya}"><title>${STRING_NAMES[s]}, ${f === 0 ? 'à vide' : 'case ' + f}</title></rect>`;
  }
  g += `<g id="dots"></g>`;
  const svg = $('#neck');
  svg.innerHTML = g;
  $$('.hit', svg).forEach(r => r.addEventListener('click', () => {
    if (LAB.mode === 'scale') { tapScaleNote(+r.dataset.s, +r.dataset.f); return; }
    LAB.sel = { s: +r.dataset.s, f: +r.dataset.f };
    updateLab(true);
  }));
  drawDots();
}

function labTargets() {
  if (!LAB.sel) return null;
  if (isPiano()) return LAB.sel.m === undefined ? null : pianoTargets();
  if (LAB.sel.s === undefined) return null;
  const { s, f } = LAB.sel;
  const a = TUNING[s] + f;
  const b = a + (LAB.dir === 'up' ? 1 : -1) * INTERVALS[LAB.key].s;
  const pos = [];
  for (let ss = 0; ss < 6; ss++) { const ff = b - TUNING[ss]; if (ff >= 0 && ff <= FRETS) pos.push({ s: ss, f: ff }); }
  // la position la plus « jouable » : peu d'écart de cases, corde proche
  pos.forEach(p => { p.cost = Math.abs(p.f - f) + 1.2 * Math.abs(p.s - s) + (p.s === s && Math.abs(p.f - f) > 4 ? 3 : 0); });
  pos.sort((x, y) => x.cost - y.cost);
  return { a, b, pos };
}

function dot(p, cls, label) {
  const x = fretCenter(p.f), y = stringY(p.s);
  return `<g class="dot ${cls}"><circle cx="${x}" cy="${y}" r="14"/><text x="${x}" y="${y + 4.5}">${label}</text></g>`;
}

function drawDots() {
  if (LAB.mode === 'scale') return drawScaleDots();
  const t = labTargets(), g = $('#dots');
  if (!g) return;
  if (!t) { g.innerHTML = ''; return; }
  if (isPiano()) return drawPianoIntervalDots(t);
  let h = '';
  t.pos.forEach((p, i) => { h += dot(p, i === 0 ? 'target' : 'alt', noteName(t.b)); });
  h += dot(LAB.sel, 'root', noteName(t.a));
  g.innerHTML = h;
}

function shapeText(from, to) {
  const ds = to.s - from.s, df = to.f - from.f;
  const cases = n => `${Math.abs(n)} case${Math.abs(n) > 1 ? 's' : ''}`;
  const fr = df === 0 ? 'même case' : df > 0 ? `${cases(df)} vers le corps` : `${cases(df)} vers la tête`;
  if (ds === 0) return `même corde, ${fr}`;
  const n = Math.abs(ds), side = ds < 0 ? 'aiguë' : 'grave';
  return `${n === 1 ? `corde voisine plus ${side}` : `${n} cordes plus ${side}s`}, ${fr}`;
}

function labPlay(together) {
  const t = labTargets(); if (!t) return;
  Amp.resume(); Amp.stopAll();
  const now = Amp.now + 0.05;
  if (together) { Amp.note(t.a, now, 2.6, 0.75); Amp.note(t.b, now + 0.012, 2.6, 0.7); }
  else { Amp.note(t.a, now, 1.1, 0.8); Amp.note(t.b, now + 0.75, 2.2, 0.8); }
}

function updateLab(play) {
  if (LAB.mode === 'scale') return updateScale();
  drawDots();
  const info = $('#labinfo'), I = INTERVALS[LAB.key];
  const t = labTargets();
  if (!t) {
    info.innerHTML = `<div class="lab-empty"><b>${I.name}</b> (${I.s} demi-ton${I.s > 1 ? 's' : ''}) — touche ${isPiano() ? 'une touche du clavier' : 'une case du manche'} pour placer la première note.</div>`;
    return;
  }
  const where = p => `corde de ${STRING_NAMES[p.s]}, ${p.f === 0 ? 'à vide' : 'case ' + p.f}`;
  const best = t.pos[0];
  info.innerHTML = `
    <div class="lab-notes">
      <span class="pill root">${noteName(t.a)}</span><span class="lab-arrow2">${LAB.dir === 'up' ? '↗' : '↘'} ${I.name}</span><span class="pill target">${noteName(t.b)}</span>
    </div>
    <p class="lab-where">${isPiano() ? pianoWhereHTML(t) : `${noteName(t.a)} : ${where(LAB.sel)}`}${isPiano() ? '' : best ? ` → ${noteName(t.b)} : ${where(best)} <em>(${shapeText(LAB.sel, best)})</em>` : ' → <em>cette note sort du manche, choisis une note plus ' + (LAB.dir === 'up' ? 'grave' : 'aiguë') + '.</em>'}</p>
    ${!isPiano() && t.pos.length > 1 ? `<p class="lab-alt">Autres positions de ce ${noteName(t.b)} : ${t.pos.slice(1).map(where).join(' · ')}</p>` : ''}
    <div class="lab-actions">
      <button class="btn primary" id="labplay">▶ Rejouer</button>
      <button class="btn" id="labtog">⇅ Ensemble</button>
    </div>
    <p class="lab-hint">${hintHTML(LAB.key, Math.min(t.a, t.b))}</p>`;
  $('#labplay').addEventListener('click', () => labPlay(false));
  $('#labtog').addEventListener('click', () => labPlay(true));
  bindTunes(info);
  if (play) labPlay(false);
}

/* ---------- Gammes ---------- */

// steps = degré diatonique (0 = 1, 2 = 3…) pour écrire les notes correctement ; extra = notes ajoutées à une boîte penta
const MAJP = { iv: [0, 2, 4, 7, 9], st: [0, 1, 2, 4, 5] };    // penta majeure
const MINP = { iv: [0, 3, 5, 7, 10], st: [0, 2, 3, 4, 6] };   // penta mineure
const HMINP = { iv: [0, 3, 5, 7, 11], st: [0, 2, 3, 4, 6] };  // squelette de la mineure harmonique
const CAGED_SHAPES = ['E', 'D', 'C', 'A', 'G'];             // forme d'accord de chaque position, en montant
const SCALES = {
  pmin:  { name: 'Pentatonique mineure', group: 'Pentatoniques', iv: [0, 3, 5, 7, 10], st: [0, 2, 3, 4, 6], desc: 'Le pain quotidien du rock et du blues.' },
  blues: { name: 'Blues (penta mineure + ♭5)', group: 'Pentatoniques', iv: [0, 3, 5, 6, 7, 10], st: [0, 2, 3, 4, 4, 6], base: 'pmin', blue: [6], desc: 'La penta mineure avec la blue note (♭5) qui grince.' },
  pmaj:  { name: 'Pentatonique majeure', group: 'Pentatoniques', iv: [0, 2, 4, 7, 9], st: [0, 1, 2, 4, 5], desc: 'Country, pop, soul : lumineuse et sans tension.' },
  pmajb: { name: 'Penta majeure + ♭3', group: 'Pentatoniques', iv: [0, 2, 3, 4, 7, 9], st: [0, 1, 2, 2, 4, 5], base: 'pmaj', blue: [3], desc: 'La penta majeure avec sa blue note (♭3) : le son B.B. King.' },
  maj:   { name: 'Majeure (ionien)', group: 'Gammes', iv: [0, 2, 4, 5, 7, 9, 11], st: [0, 1, 2, 3, 4, 5, 6], caged: MAJP, desc: 'Do ré mi fa sol la si : la référence.' },
  min:   { name: 'Mineure naturelle (éolien)', group: 'Gammes', iv: [0, 2, 3, 5, 7, 8, 10], st: [0, 1, 2, 3, 4, 5, 6], caged: MINP, desc: 'Sombre et mélancolique.' },
  hmin:  { name: 'Mineure harmonique', group: 'Gammes', iv: [0, 2, 3, 5, 7, 8, 11], st: [0, 1, 2, 3, 4, 5, 6], caged: HMINP, desc: 'La sensible apporte une couleur orientale, néoclassique.' },
  dor:   { name: 'Dorien', group: 'Modes', iv: [0, 2, 3, 5, 7, 9, 10], st: [0, 1, 2, 3, 4, 5, 6], caged: MINP, desc: 'Mineur avec une 6te majeure : funk, jazz, Santana.' },
  phr:   { name: 'Phrygien', group: 'Modes', iv: [0, 1, 3, 5, 7, 8, 10], st: [0, 1, 2, 3, 4, 5, 6], caged: MINP, desc: 'La ♭2 sonne espagnol, flamenco, metal.' },
  lyd:   { name: 'Lydien', group: 'Modes', iv: [0, 2, 4, 6, 7, 9, 11], st: [0, 1, 2, 3, 4, 5, 6], caged: MAJP, desc: 'Majeur avec une ♯4 : rêveur, musique de film.' },
  mix:   { name: 'Mixolydien', group: 'Modes', iv: [0, 2, 4, 5, 7, 9, 10], st: [0, 1, 2, 3, 4, 5, 6], caged: MAJP, desc: 'Majeur avec une ♭7 : rock, blues-rock, funk.' },
};
const KEYS = [ // [nom, classe de hauteur, lettre]
  ['Do', 0, 0], ['Ré♭', 1, 1], ['Ré', 2, 1], ['Mi♭', 3, 2], ['Mi', 4, 2], ['Fa', 5, 3],
  ['Fa♯', 6, 3], ['Sol', 7, 4], ['La♭', 8, 5], ['La', 9, 5], ['Si♭', 10, 6], ['Si', 11, 6],
];
const LETTERS = ['Do', 'Ré', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
const NATURAL = [0, 2, 4, 5, 7, 9, 11];
const ACC = { '-2': '𝄫', '-1': '♭', 0: '', 1: '♯', 2: '𝄪' };
const SC = { scale: 'pmin', key: 9, pos: 1, label: 'note', all: true, speed: 1, system: '3nps' };
const SPEEDS = [['Lent', 0.5], ['Moyen', 0.32], ['Rapide', 0.2]];

const mod12 = n => ((n % 12) + 12) % 12;
function spell(keyIdx, iv, st) {
  const [, pc, letter] = KEYS[keyIdx];
  const L = (letter + st) % 7;
  let acc = mod12(pc + iv - NATURAL[L]); if (acc > 6) acc -= 12;
  return LETTERS[L] + (ACC[acc] ?? '?');
}
function degreeLabel(iv, st) {
  let acc = iv - NATURAL[st]; if (acc > 6) acc -= 12;
  return (acc < 0 ? '♭'.repeat(-acc) : '♯'.repeat(Math.max(acc, 0))) + (st + 1);
}
const isCaged = sc => SC.system === 'caged' && !!SCALES[sc].caged;
const positionsOf = sc => isCaged(sc) ? 5 : SCALES[SCALES[sc].base || sc].iv.length;

// Calcule les notes d'une position : boîte à 2 notes/corde (penta) ou 3 notes/corde (7 notes)
function scalePosition() {
  if (isPiano()) return pianoScaleNotes();
  const S = SCALES[SC.scale], caged = isCaged(SC.scale);
  const B = caged ? S.caged : SCALES[S.base || SC.scale];
  const keyPc = KEYS[SC.key][1], n = B.iv.length, nps = n === 5 ? 2 : 3;
  const startIv = B.iv[SC.pos - 1];
  let p0 = 40 + mod12(keyPc + startIv - 40);            // plus grave sur la corde de Mi grave (case 0 à 11)
  const notes = [];
  let k = SC.pos - 1, pitch = p0;
  for (let s = 5; s >= 0; s--) for (let j = 0; j < nps; j++) {
    const iv = B.iv[k % n];
    notes.push({ s, f: pitch - TUNING[s], m: pitch, iv, st: B.st[k % n] });
    const nextIv = B.iv[(k + 1) % n] + (k % n === n - 1 ? 12 : 0);
    pitch += nextIv - iv; k++;
  }
  if (Math.min(...notes.map(n => n.f)) < 0) notes.forEach(n => { n.f += 12; n.m += 12; }); // sous le sillet : une octave plus haut
  // CAGED : boîte penta + les 2 notes manquantes, placées dans l'empan de la boîte
  if (caged) {
    const box = [...notes].sort((a, b) => a.m - b.m);
    const lo = Math.min(...box.map(n => n.f)), hi = Math.max(...box.map(n => n.f));
    const minM = box[0].m, maxM = box[box.length - 1].m;
    const taken = new Set(box.map(n => n.s + ':' + n.f));
    S.iv.forEach((iv, idx) => {
      if (B.iv.includes(iv)) return;
      for (let m = minM - 3; m <= maxM + 3; m++) {
        if (mod12(m - keyPc) !== iv) continue;
        const below = [...box].reverse().find(n => n.m < m) || box[0];
        const strings = [0, 1, 2, 3, 4, 5].sort((a, b) => Math.abs(a - below.s) - Math.abs(b - below.s) || b - a);
        const place = (slack) => strings.find(st => { const f = m - TUNING[st]; return f >= lo - slack && f <= hi + slack && !taken.has(st + ':' + f); });
        let st = place(0);
        if (st === undefined && m >= minM && m <= maxM) st = place(1);
        if (st === undefined) continue;
        taken.add(st + ':' + (m - TUNING[st]));
        notes.push({ s: st, f: m - TUNING[st], m, iv, st: S.st[idx] });
      }
    });
  }
  // blue notes : sur la même corde que la note de la gamme juste en dessous (4 → ♭5, 2 → ♭3)
  if (S.blue) for (const bIv of S.blue) {
    const idx = S.iv.indexOf(bIv), prevIv = S.iv[idx - 1], d = bIv - prevIv;
    notes.filter(nt => mod12(nt.m - keyPc) === prevIv)
      .forEach(nt => notes.push({ s: nt.s, f: nt.f + d, m: nt.m + d, iv: bIv, st: S.st[idx], blue: true }));
  }
  if (Math.min(...notes.map(n => n.f)) < 0) notes.forEach(n => { n.f += 12; n.m += 12; }); // sous le sillet : une octave plus haut
  notes.sort((a, b) => a.m - b.m);
  notes.forEach(nt => { nt.name = spell(SC.key, nt.iv, nt.st); nt.deg = degreeLabel(nt.iv, nt.st); nt.root = nt.iv === 0; });
  return notes;
}

function scaleControlsHTML() {
  const groups = {};
  Object.entries(SCALES).forEach(([k, v]) => (groups[v.group] = groups[v.group] || []).push([k, v]));
  return `
    <div class="sc-row">
      <label class="field"><span>Gamme</span>
        <select id="scsel">${Object.entries(groups).map(([g, list]) => `<optgroup label="${g}">${list.map(([k, v]) => `<option value="${k}" ${k === SC.scale ? 'selected' : ''}>${v.name}</option>`).join('')}</optgroup>`).join('')}</select>
      </label>
      <label class="field"><span>Tonalité</span>
        <select id="sckey">${KEYS.map(([n], i) => `<option value="${i}" ${i === SC.key ? 'selected' : ''}>${n}</option>`).join('')}</select>
      </label>
    </div>
    <div class="lab-tools">
      ${isPiano() ? '' : `<div class="seg" role="group" aria-label="Position" id="scpos">
        <span class="seg-label">Position</span>
        ${Array.from({ length: positionsOf(SC.scale) }, (_, i) => `<button data-pos="${i + 1}" class="${SC.pos === i + 1 ? 'on' : ''}" title="${isCaged(SC.scale) ? 'Forme de ' + CAGED_SHAPES[i] : ''}">${i + 1}${isCaged(SC.scale) ? `<small>${CAGED_SHAPES[i]}</small>` : ''}</button>`).join('')}
      </div>
      ${SCALES[SC.scale].caged ? `<div class="seg" role="group" aria-label="Système">
        <button data-system="3nps" class="${SC.system === '3nps' ? 'on' : ''}">3 notes/corde</button>
        <button data-system="caged" class="${SC.system === 'caged' ? 'on' : ''}">CAGED</button>
      </div>` : ''}`}
      <div class="sc-opts">
        <div class="seg" role="group" aria-label="Étiquettes">
          <button data-label="note" class="${SC.label === 'note' ? 'on' : ''}">Notes</button>
          <button data-label="deg" class="${SC.label === 'deg' ? 'on' : ''}">Degrés</button>
        </div>
        ${isPiano() ? '' : `<label class="toggle"><input type="checkbox" id="scall" ${SC.all ? 'checked' : ''}> Toute la gamme</label>`}
      </div>
    </div>`;
}

function bindScaleControls() {
  $('#scsel').addEventListener('change', e => {
    SC.scale = e.target.value;
    if (SC.pos > positionsOf(SC.scale)) SC.pos = 1;
    renderLab();
  });
  $('#sckey').addEventListener('change', e => { SC.key = +e.target.value; updateScale(); });
  $$('[data-system]').forEach(b => b.addEventListener('click', () => {
    if (SC.system === b.dataset.system) return;
    SC.system = b.dataset.system;
    if (SC.pos > positionsOf(SC.scale)) SC.pos = 1;
    Amp.stopAll(); renderLab();
  }));
  $$('[data-pos]').forEach(b => b.addEventListener('click', () => {
    SC.pos = +b.dataset.pos;
    $$('[data-pos]').forEach(x => x.classList.toggle('on', x === b));
    updateScale();
  }));
  $$('[data-label]').forEach(b => b.addEventListener('click', () => {
    SC.label = b.dataset.label;
    $$('[data-label]').forEach(x => x.classList.toggle('on', x === b));
    drawScaleDots();
  }));
  if ($('#scall')) $('#scall').addEventListener('change', e => { SC.all = e.target.checked; drawScaleDots(); });
}

function drawScaleDots() {
  if (isPiano()) return drawPianoScaleDots();
  const g = $('#dots'); if (!g) return;
  const notes = scalePosition(), S = SCALES[SC.scale], keyPc = KEYS[SC.key][1];
  let h = '';
  if (SC.all) { // le reste de la gamme, en discret
    const taken = new Set(notes.map(n => n.s + ':' + n.f));
    for (let s = 0; s < 6; s++) for (let f = 1; f <= FRETS; f++) {
      const iv = mod12(TUNING[s] + f - keyPc), idx = S.iv.indexOf(iv);
      if (idx < 0 || taken.has(s + ':' + f)) continue;
      const x = fretCenter(f), y = stringY(s);
      const gct = SC.chordPcs && SC.chordPcs.includes(mod12(TUNING[s] + f)) ? 'gct' : '';
      h += `<circle class="ghost ${iv === 0 ? 'groot' : ''} ${gct}" data-pc="${mod12(TUNING[s] + f)}" cx="${x}" cy="${y}" r="6"/>`;
    }
  }
  notes.forEach((n, i) => {
    if (n.f < 0 || n.f > FRETS) return;
    const x = fretCenter(n.f), y = stringY(n.s);
    const cls = (n.root ? 'root' : n.blue ? 'bluen' : 'scale') + (SC.chordPcs && SC.chordPcs.includes(mod12(n.m)) ? ' ct' : '');
    h += `<g class="dot sdot ${cls}" data-i="${i}" data-pc="${mod12(n.m)}"><circle cx="${x}" cy="${y}" r="15"/><text x="${x}" y="${y + 4}">${SC.label === 'note' ? n.name : n.deg}</text></g>`;
  });
  g.innerHTML = h;
}

let scaleTimers = [];
function stopScaleAnim() { scaleTimers.forEach(clearTimeout); scaleTimers = []; $$('#dots .lit').forEach(d => d.classList.remove('lit')); }

function playScale(dir) {
  const notes = scalePosition().map((n, i) => ({ ...n, i }));
  let seq = dir === 'down' ? [...notes].reverse() : notes;
  if (dir === 'both') seq = [...notes, ...[...notes].reverse().slice(1)];
  Amp.resume(); Amp.stopAll(); stopScaleAnim();
  const step = SPEEDS[SC.speed][1], t0 = Amp.now + 0.06;
  seq.forEach((n, j) => {
    const last = j === seq.length - 1;
    Amp.note(n.m, t0 + j * step, last ? 2 : step * 1.5, 0.72);
    scaleTimers.push(setTimeout(() => {
      $$('#dots .lit').forEach(d => d.classList.remove('lit'));
      const d = $(`#dots [data-i="${n.i}"]`); if (d) d.classList.add('lit');
    }, (0.06 + j * step) * 1000));
  });
  scaleTimers.push(setTimeout(() => $$('#dots .lit').forEach(d => d.classList.remove('lit')), (0.06 + seq.length * step + 0.6) * 1000));
}

function tapScaleNote(s, f) {
  Amp.resume(); if (!(typeof PB !== 'undefined' && PB.on)) Amp.stopAll(); stopScaleAnim();
  Amp.note(TUNING[s] + f, Amp.now + 0.03, 1.6, 0.8);
  const notes = scalePosition();
  const i = notes.findIndex(n => n.s === s && n.f === f);
  if (i >= 0) { const d = $(`#dots [data-i="${i}"]`); if (d) { d.classList.add('lit'); scaleTimers.push(setTimeout(() => d.classList.remove('lit'), 500)); } }
}

function updateScale() {
  stopScaleAnim();
  drawScaleDots();
  const S = SCALES[SC.scale], notes = scalePosition();
  const frets = notes.map(n => n.f), lo = Math.min(...frets), hi = Math.max(...frets);
  // sur petit écran, faire défiler le manche (ou le clavier) jusqu'à la position
  const wrap = $('.neck-wrap'), svg = $('#neck');
  if (isPiano()) scrollToMidi(notes[0].m + 6);
  else if (wrap && svg && wrap.scrollWidth > wrap.clientWidth) {
    const mid = (fretCenter(lo) + fretCenter(hi)) / 2 / NECK.W * svg.getBoundingClientRect().width;
    wrap.scrollTo({ left: Math.max(0, mid - wrap.clientWidth / 2), behavior: 'smooth' });
  }
  const formula = S.iv.map((iv, i) => {
    const d = degreeLabel(iv, S.st[i]);
    return S.blue && S.blue.includes(iv) ? `<span class="blue-txt">${d}</span>` : d;
  }).join(' – ');
  const names = S.iv.map((iv, i) => spell(SC.key, iv, S.st[i])).join(' ');
  $('#labinfo').innerHTML = `
    <div class="lab-notes"><span class="pill root">${KEYS[SC.key][0]}</span><span class="sc-title">${S.name}</span><span class="badge">${isPiano() ? `Octave jouable : ${octName(notes[0].m)} → ${octName(notes[notes.length - 1].m)}` : isCaged(SC.scale) ? `CAGED · forme de ${CAGED_SHAPES[SC.pos - 1]}` : SCALES[SC.scale].caged ? '3 notes/corde · position ' + SC.pos : 'Position ' + SC.pos} ${isPiano() ? '' : ` · cases ${lo} à ${hi}`}</span></div>
    <p class="lab-where">${S.desc}</p>
    <p class="lab-alt">Formule : <b>${formula}</b> · Notes : <b>${names}</b></p>
    <div class="lab-actions">
      <button class="btn primary" data-play="up">▶ Montée</button>
      <button class="btn" data-play="down">◀ Descente</button>
      <button class="btn" data-play="both">⇅ Aller-retour</button>
      <div class="seg" role="group" aria-label="Vitesse">${SPEEDS.map(([n], i) => `<button data-speed="${i}" class="${SC.speed === i ? 'on' : ''}">${n}</button>`).join('')}</div>
    </div>
    <p class="lab-hint"><em>Astuce : touche une note ${isPiano() ? 'du clavier' : 'du manche'} pour l’entendre seule.</em></p>`;
  $$('[data-play]').forEach(b => b.addEventListener('click', () => playScale(b.dataset.play)));
  $$('[data-speed]').forEach(b => b.addEventListener('click', () => {
    SC.speed = +b.dataset.speed;
    $$('[data-speed]').forEach(x => x.classList.toggle('on', x === b));
  }));
}

/* ---------- Clavier ---------- */

document.addEventListener('keydown', e => {
  if (!G || !$('#game').classList.contains('active') || e.metaKey || e.ctrlKey || e.altKey) return;
  const idx = '1234567890-='.indexOf(e.key);
  const opts = $$('#options .opt');
  if (idx >= 0 && idx < opts.length) { e.preventDefault(); onOption(opts[idx].dataset.key); return; }
  if (e.key === ' ') { e.preventDefault(); replay(); return; }
  if (e.key === 'Enter') { e.preventDefault(); onNext(); return; }
  if (e.key === 'Escape') quitGame();
});

/* ---------- Démarrage ---------- */

['touchend', 'pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => { if (Amp.ctx) Amp.wake(); }, { passive: true }));
document.addEventListener('visibilitychange', () => { if (!document.hidden && Amp.ctx) Amp.wake(); });

$('#plug').addEventListener('click', async () => {
  $('#plug').hidden = true;
  $('#loading').hidden = false;
  try {
    await Amp.init(p => {
      $('#loadfill').style.width = Math.round(p * 100) + '%';
      $('#loadtext').textContent = p < 1 ? `Chauffe des lampes… ${Math.round(p * 100)} %` : 'Prêt !';
    });
    Amp.strum(voicing(40, 'maj'), Amp.now + 0.05, 2.8, 0.03, 0.55);
    setTimeout(() => { renderHome(); show('home'); }, 450);
  } catch (err) {
    console.error(err);
    $('#loadtext').textContent = 'Impossible de charger les sons. Ouvre la page via un serveur web (pas en fichier local).';
    $('#plug').hidden = false;
  }
});
