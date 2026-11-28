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
const LOW = 40, HIGH = 84; // échantillons Mi2 → Do6

const Amp = {
  ctx: null, buffers: {}, voices: new Set(),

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

    const midis = []; for (let m = LOW; m <= HIGH; m++) midis.push(m);
    let done = 0;
    await Promise.all(midis.map(async m => {
      const r = await fetch(`sons/${m}.mp3`);
      if (!r.ok) throw new Error(`son ${m} introuvable`);
      const ab = await r.arrayBuffer();
      this.buffers[m] = await new Promise((res, rej) => c.decodeAudioData(ab, res, rej));
      onProgress(++done / midis.length);
    }));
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
    const s = Math.min(HIGH, Math.max(LOW, midi));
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
      ${UNLOCK_ALL ? '<span class="badge test-badge">🔓 Mode test</span>' : ''}
    </header>
    <div class="stats">
      <div class="stat">
        <div class="rank-row"><span class="value">${r.name}</span><span class="xp-num">${state.xp} XP${r.next ? ` / ${r.next.xp}` : ''}</span></div>
        <div class="xpbar"><i style="width:${r.pct}%"></i></div>
      </div>
      <div class="stat"><span class="label">Série</span><span class="value"><span class="flame">${ICON.flame}</span>${currentStreak()} j</span></div>
      <div class="stat"><span class="label">Étoiles</span><span class="value"><span class="star-ico">★</span>${total}/${allLevels.length * 3}</span></div>
    </div>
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
      Sons : guitare électrique claire du soundfont FluidR3 GM (Frank Wen, licence MIT),
      via <a href="https://github.com/gleitz/midi-js-soundfonts" target="_blank" rel="noopener">midi-js-soundfonts</a>.<br>
      Ta progression est enregistrée dans ce navigateur. <button id="reset">Tout remettre à zéro</button>
    </footer>`;

  $$('#home [data-level]').forEach(b => b.addEventListener('click', () => startLevel(LEVELS[b.dataset.level])));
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
    : type === 'chord' ? 'Chaque accord est gratté sur une guitare en son clair.'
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
