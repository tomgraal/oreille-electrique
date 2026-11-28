'use strict';

/* =========================================================
   L'Oreille Électrique — Harmonie
   Cycle des quintes, progressions par style + playbacks, système Nashville
   (utilise les globales d'app.js : Amp, KEYS, SCALES, SC, LAB, voicing, spell…)
   ========================================================= */

const QSYM  = { maj: '', min: 'm', dom7: '7', maj7: 'maj7', m7: 'm7', dim: '°' };
const QNASH = { maj: '', min: '-', dom7: '⁷', maj7: 'Δ⁷', m7: '-⁷', dim: '°' };
const chd = (roman, off, step, q) => ({ roman, off, step, q });

function chordRootMidi(keyIdx, c) { return fitRoot(40 + mod12(KEYS[keyIdx][1] + c.off - 40)); }
function chordName(keyIdx, c) { return spell(keyIdx, c.off, c.step) + QSYM[c.q]; }
function nashName(c) {
  let acc = c.off - NATURAL[c.step]; if (acc > 6) acc -= 12;
  return (acc < 0 ? '♭' : acc > 0 ? '♯' : '') + (c.step + 1) + QNASH[c.q];
}
function chordPcs(keyIdx, c) {
  const root = KEYS[keyIdx][1] + c.off;
  const shape = { maj: [0, 4, 7], min: [0, 3, 7], dom7: [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], dim: [0, 3, 6] }[c.q];
  return shape.map(i => mod12(root + i));
}
function playChord(keyIdx, c, when = Amp.now + 0.04, dur = 2.4) { Amp.strum(voicing(chordRootMidi(keyIdx, c), c.q), when, dur); }

/* ---------- Grooves : grille de 16 doubles-croches par mesure ----------
   accords : D/d = aller long/court, U/u = retour long/court, p = power chord, c = « chank » funk, A = arpège
   basse : R fondamentale, 3 tierce, 5 quinte, 6 sixte, b7, 8 octave, A note d'approche vers l'accord suivant
   batterie : k grosse caisse, s caisse claire, h charleston, r ride, p charleston au pied, x rim/palmas */
const E8 = [0, 2, 4, 6, 8, 10, 12, 14], E16 = [...Array(16).keys()];
const GROOVES = {
  rock:     { chord: E8.map(s => [s, 'p']), bass: E8.map(s => [s, 'R']), drums: { k: [0, 7, 8], s: [4, 12], h: E8 } },
  pop:      { chord: [[0, 'D'], [4, 'D'], [6, 'U'], [10, 'U'], [12, 'D'], [14, 'U']], bass: [[0, 'R'], [6, 'R'], [8, 'R'], [12, '5']], drums: { k: [0, 6, 8], s: [4, 12], h: E8 } },
  shuffle:  { swing: true, chord: [[0, 'D'], [4, 'd'], [12, 'd'], [14, 'u']], bass: [[0, 'R'], [2, '3'], [4, '5'], [6, '6'], [8, 'b7'], [10, '6'], [12, '5'], [14, '3']], drums: { k: [0, 8], s: [4, 12], h: E8 } },
  swing:    { swing: true, chord: [[0, 'd'], [6, 'u']], bass: [[0, 'R'], [4, '3'], [8, '5'], [12, 'A']], drums: { r: [0, 4, 6, 8, 12, 14], p: [4, 12] } },
  funk:     { chord: [[0, 'c'], [3, 'c'], [6, 'c'], [10, 'c'], [11, 'c'], [14, 'c']], bass: [[0, 'R'], [3, 'R'], [6, '8'], [10, 'R'], [13, '5'], [14, 'b7']], drums: { k: [0, 6, 10], s: [4, 12], h: E16 } },
  ballad:   { chord: E8.map(s => [s, 'A']), bass: [[0, 'R'], [10, '5']], drums: { k: [0, 10], s: [8], h: [0, 4, 8, 12] } },
  folk:     { chord: [[0, 'D'], [4, 'd'], [6, 'u'], [8, 'd'], [10, 'u'], [12, 'D'], [14, 'u']], bass: [[0, 'R'], [8, '5']], drums: { k: [0, 8], s: [4, 12], h: E8 } },
  reggae:   { chord: [[4, 'c'], [12, 'c']], bass: [[0, 'R'], [6, '5'], [10, 'R'], [14, '3']], drums: { k: [8], x: [8], h: E8 } },
  bossa:    { chord: [[0, 'b'], [3, 'b'], [6, 'b'], [10, 'b'], [13, 'b']], bass: [[0, 'R'], [6, '5'], [8, '5']], drums: { x: [0, 6, 12], h: E8, k: [0, 6, 8, 14] } },
  flamenco: { chord: [[0, 'D'], [3, 'u'], [4, 'd'], [8, 'D'], [11, 'u'], [12, 'd']], bass: [[0, 'R'], [8, '5']], drums: { x: [4, 12] } },
};

/* ---------- Progressions ---------- */
const I = chd('I', 0, 0, 'maj'), IV = chd('IV', 5, 3, 'maj'), V = chd('V', 7, 4, 'maj'), vi = chd('vi', 9, 5, 'min');
const I7 = chd('I7', 0, 0, 'dom7'), IV7 = chd('IV7', 5, 3, 'dom7'), V7 = chd('V7', 7, 4, 'dom7');
const ii7 = chd('ii7', 2, 1, 'm7'), Imaj7 = chd('IΔ7', 0, 0, 'maj7'), vi7 = chd('vi7', 9, 5, 'm7');
const bVII = chd('♭VII', 10, 6, 'maj'), bVI = chd('♭VI', 8, 5, 'maj'), bIII = chd('♭III', 3, 2, 'maj');
const im = chd('i', 0, 0, 'min'), im7 = chd('i7', 0, 0, 'm7');
const ivm7 = chd('iv7', 5, 3, 'm7'), bVI7 = chd('♭VI7', 8, 5, 'dom7');
const II7 = chd('II7', 2, 1, 'dom7'), bII7 = chd('♭II7', 1, 1, 'dom7');

const PROGS = [
  { id: 'blues', style: 'Blues', name: 'Blues 12 mesures', key: 9, bpm: 92, groove: 'shuffle', scales: ['blues', 'pmin', 'mix', 'pmajb'],
    chords: [I7, I7, I7, I7, IV7, IV7, I7, I7, V7, IV7, I7, V7],
    desc: 'La grille fondatrice : trois accords de septième sur 12 mesures, en rythme shuffle (ternaire).',
    why: 'Tous les accords sont des 7 de dominante, d’où la couleur « crade » du blues. La penta mineure jouée sur des accords majeurs crée la fameuse tension bluesy.' },
  { id: 'mblues', style: 'Blues', name: 'Blues mineur', key: 9, bpm: 76, groove: 'shuffle', scales: ['pmin', 'blues', 'min', 'dor'],
    chords: [im7, im7, im7, im7, ivm7, ivm7, im7, im7, bVI7, V7, im7, V7],
    desc: 'Le blues en mineur, plus sombre et plus lent : la grille de « The Thrill Is Gone ».',
    why: 'Mêmes 12 mesures que le blues majeur, mais i et iv sont mineurs. Le ♭VI7 → V7 de la fin crée une descente chromatique dramatique qui ramène sur i.' },
  { id: 'rock', style: 'Rock', name: 'I – IV – V', key: 4, bpm: 126, groove: 'rock', scales: ['pmin', 'pmaj', 'mix'],
    chords: [I, IV, V, IV],
    desc: 'Les trois accords majeurs de la tonalité : la base de milliers de morceaux de rock’n’roll.',
    why: 'I = la maison, IV = on s’éloigne, V = la tension qui donne envie de rentrer sur I.' },
  { id: 'mixo', style: 'Rock', name: 'I – ♭VII – IV – I', key: 2, bpm: 112, groove: 'rock', scales: ['mix', 'pmin', 'pmaj'],
    chords: [I, bVII, IV, I],
    desc: 'Le ♭VII emprunté au mode mixolydien : le son du rock classique.',
    why: 'Le ♭VII n’existe pas dans la gamme majeure : il vient du mixolydien (majeur avec une ♭7), d’où la gamme conseillée.' },
  { id: 'pop', style: 'Pop', name: 'I – V – vi – IV', key: 7, bpm: 100, groove: 'pop', scales: ['pmaj', 'maj'],
    chords: [I, V, vi, IV],
    desc: 'La progression pop par excellence, entendue dans d’innombrables tubes.',
    why: 'Les trois accords majeurs plus le relatif mineur (vi) qui apporte la petite touche d’émotion.' },
  { id: 'fifties', style: 'Doo-wop', name: 'I – vi – IV – V', key: 0, bpm: 76, groove: 'ballad', scales: ['maj', 'pmaj'],
    chords: [I, vi, IV, V],
    desc: 'La grille des années 50 (celle de « Stand by Me »), jouée ici en arpèges.',
    why: 'Le vi fait un pont tout doux entre I et IV, puis le V relance le tour.' },
  { id: 'iiVI', style: 'Jazz', name: 'ii – V – I', key: 0, bpm: 120, groove: 'swing', scales: ['maj', 'dor', 'mix'],
    chords: [ii7, V7, Imaj7, Imaj7],
    desc: 'LA cadence du jazz, avec des accords enrichis (m7, 7, maj7) sur un swing.',
    why: 'Sur le cycle des quintes, ii → V → I recule d’un cran à chaque accord : chaque basse descend d’une quinte. C’est le moteur de presque tous les standards.' },
  { id: 'turn', style: 'Jazz', name: 'I – vi – ii – V', key: 5, bpm: 132, groove: 'swing', scales: ['maj'],
    chords: [Imaj7, vi7, ii7, V7],
    desc: 'Le « turnaround » : la formule qui fait tourner une grille en boucle.',
    why: 'Après le I, on descend le cycle des quintes : vi → ii → V → I. Chaque accord prépare le suivant.' },
  { id: 'bossa', style: 'Bossa nova', name: 'IΔ7 – II7 – ii7 – ♭II7', key: 5, bpm: 130, groove: 'bossa', scales: ['maj', 'lyd', 'mix'],
    chords: [Imaj7, Imaj7, II7, II7, ii7, bII7, Imaj7, bII7],
    desc: 'L’harmonie typique de la bossa nova (celle de « The Girl from Ipanema »), sur le balancement syncopé guitare + rim.',
    why: 'Le II7 est la « dominante de la dominante » (il veut aller vers V). Le ♭II7 remplace le V7 : c’est la substitution tritonique, qui fait glisser la basse d’un demi-ton vers la tonique.' },
  { id: 'country', style: 'Country / Folk', name: 'I – IV – I – V', key: 7, bpm: 112, groove: 'folk', scales: ['pmaj', 'maj'],
    chords: [I, IV, I, V],
    desc: 'Le « boom-chick » country : basse alternée fondamentale/quinte et accords francs.',
    why: 'Toujours I, IV et V, mais on revient à la maison entre chaque sortie.' },
  { id: 'funk', style: 'Funk', name: 'i7 – IV7 (dorien)', key: 4, bpm: 98, groove: 'funk', scales: ['dor', 'pmin'],
    chords: [im7, im7, IV7, IV7],
    desc: 'Deux accords en boucle et un groove en doubles-croches.',
    why: 'Un accord mineur suivi d’un IV majeur : c’est la signature du mode dorien (mineur avec une 6te majeure).' },
  { id: 'minor', style: 'Rock / Pop mineur', name: 'i – ♭VI – ♭III – ♭VII', key: 9, bpm: 80, groove: 'ballad', scales: ['min', 'pmin'],
    chords: [im, bVI, bIII, bVII],
    desc: 'La boucle mineure « épique », des ballades rock aux musiques de film.',
    why: 'Quatre accords de la gamme mineure naturelle (éolien) : la gamme conseillée colle à tous.' },
  { id: 'andalouse', style: 'Flamenco', name: 'i – ♭VII – ♭VI – V', key: 9, bpm: 104, groove: 'flamenco', scales: ['hmin', 'min', 'pmin'],
    chords: [im, bVII, bVI, V],
    desc: 'La cadence andalouse : une basse qui descend marche par marche jusqu’au V majeur.',
    why: 'Le V est majeur (Mi en La mineur) : il contient le Sol♯ de la mineure harmonique, c’est lui qui sonne espagnol.' },
  { id: 'reggae', style: 'Reggae', name: 'I – IV', key: 9, bpm: 74, groove: 'reggae', scales: ['pmaj', 'maj'],
    chords: [I, IV, I, IV],
    desc: 'Accords à contretemps (le « skank ») sur une batterie « one drop ».',
    why: 'Deux accords suffisent : tout est dans le placement rythmique, sur les temps faibles.' },
];

/* ---------- Synthés : batterie et basse ---------- */
const Kit = {
  init() {
    if (this.bus) return;
    const c = Amp.ctx;
    this.bus = c.createGain(); this.bus.gain.value = 0.55; this.bus.connect(Amp.out);
    this.bassBus = c.createGain(); this.bassBus.gain.value = 0.5;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
    this.bassBus.connect(lp); lp.connect(Amp.out);
    const len = c.sampleRate;
    this.noise = c.createBuffer(1, len, c.sampleRate);
    const d = this.noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  },
  env(node, t, v, dec) { node.gain.setValueAtTime(v, t); node.gain.exponentialRampToValueAtTime(0.0001, t + dec); },
  hit(type, t, vel = 1) {
    const c = Amp.ctx;
    if (type === 'k') {
      const o = c.createOscillator(), g = c.createGain();
      o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
      this.env(g, t, 0.95 * vel, 0.32); o.connect(g); g.connect(this.bus); o.start(t); o.stop(t + 0.35);
      return;
    }
    const n = c.createBufferSource(); n.buffer = this.noise;
    const f = c.createBiquadFilter(), g = c.createGain();
    n.connect(f); f.connect(g); g.connect(this.bus);
    const off = Math.random() * 0.5;
    if (type === 's') {
      f.type = 'highpass'; f.frequency.value = 1100; this.env(g, t, 0.5 * vel, 0.16);
      const o = c.createOscillator(), og = c.createGain(); o.type = 'triangle'; o.frequency.value = 190;
      this.env(og, t, 0.35 * vel, 0.08); o.connect(og); og.connect(this.bus); o.start(t); o.stop(t + 0.1);
      n.start(t, off, 0.2);
    } else if (type === 'h' || type === 'p') {
      f.type = 'highpass'; f.frequency.value = type === 'p' ? 6000 : 7500; this.env(g, t, (type === 'p' ? 0.1 : 0.16) * vel, type === 'p' ? 0.05 : 0.04); n.start(t, off, 0.06);
    } else if (type === 'r') {
      f.type = 'bandpass'; f.frequency.value = 6500; f.Q.value = 0.6; this.env(g, t, 0.14 * vel, 0.35); n.start(t, off, 0.4);
    } else if (type === 'x') {
      f.type = 'bandpass'; f.frequency.value = 1700; f.Q.value = 1.2; this.env(g, t, 0.45 * vel, 0.07); n.start(t, off, 0.1);
    }
  },
  bass(m, t, dur) {
    const c = Amp.ctx, fq = 440 * Math.pow(2, (m - 69) / 12);
    const o1 = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain();
    o1.type = 'triangle'; o1.frequency.value = fq; o2.type = 'sine'; o2.frequency.value = fq / 2;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.9, t + 0.01);
    g.gain.setTargetAtTime(0.55, t + 0.02, 0.15); g.gain.setTargetAtTime(0, t + dur, 0.04);
    o1.connect(g); o2.connect(g); g.connect(this.bassBus);
    o1.start(t); o2.start(t); o1.stop(t + dur + 0.3); o2.stop(t + dur + 0.3);
  },
};

/* ---------- Lecteur en boucle (ordonnanceur à anticipation) ---------- */
const PB = {
  on: false, timer: null, uiTimers: [], drums: true, bass: true,
  start(prog, keyIdx, bpm, onBar) {
    this.stop();
    Amp.resume(); Kit.init();
    Object.assign(this, { on: true, prog, key: keyIdx, bpm, onBar, bar: 0, step: 0, arp: 0, next: Amp.now + 0.12 });
    this.timer = setInterval(() => this.tick(), 25);
    this.tick();
  },
  stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null; this.on = false;
    this.uiTimers.forEach(clearTimeout); this.uiTimers = [];
    if (Amp.ctx) Amp.stopAll();
  },
  tick() {
    while (this.on && this.next < Amp.now + 0.15) {
      this.schedule(this.bar, this.step, this.next);
      this.next += 60 / this.bpm / 4;
      if (++this.step === 16) { this.step = 0; this.bar = (this.bar + 1) % this.prog.chords.length; }
    }
  },
  schedule(bar, step, t0) {
    const G = GROOVES[this.prog.groove], beat = 60 / this.bpm, sd = beat / 4;
    const t = t0 + (G.swing && step % 4 === 2 ? beat / 6 : 0);
    const c = this.prog.chords[bar], nextC = this.prog.chords[(bar + 1) % this.prog.chords.length];
    if (step === 0) {
      const delay = Math.max(0, (t - Amp.now) * 1000);
      this.uiTimers.push(setTimeout(() => this.on && this.onBar && this.onBar(bar), delay));
      if (this.uiTimers.length > 40) this.uiTimers.splice(0, 20);
    }
    const notes = voicing(chordRootMidi(this.key, c), c.q);
    for (const [st, type] of G.chord) {
      if (st !== step) continue;
      if (type === 'D') Amp.strum(notes, t, sd * 3.6, 0.014, 0.42);
      else if (type === 'd') Amp.strum(notes, t, sd * 1.3, 0.01, 0.36);
      else if (type === 'U') Amp.strum([...notes].reverse().slice(0, 4), t, sd * 3, 0.012, 0.3);
      else if (type === 'u') Amp.strum([...notes].reverse().slice(0, 4), t, sd * 1.2, 0.01, 0.28);
      else if (type === 'p') Amp.strum(notes.slice(0, 3), t, sd * 1.4, 0.006, 0.4);
      else if (type === 'c') Amp.strum(notes.slice(-4), t, sd * 0.7, 0.006, 0.34);
      else if (type === 'b') Amp.strum(notes.slice(-4), t, sd * 1.8, 0.004, 0.3);
      else if (type === 'A') { const order = [0, 2, 3, 4, 5, 4, 3, 2]; Amp.note(notes[order[this.arp++ % 8] % notes.length], t, sd * 4, 0.5); }
    }
    if (this.bass) for (const [st, deg] of G.bass) {
      if (st !== step) continue;
      const root = 33 + mod12(KEYS[this.key][1] + c.off - 33);
      const minor = ['min', 'm7', 'dim'].includes(c.q);
      let m = root + ({ R: 0, 3: minor ? 3 : 4, 5: c.q === 'dim' ? 6 : 7, 6: 9, b7: 10, 8: 12 }[deg] ?? 0);
      if (deg === 'A') m = 33 + mod12(KEYS[this.key][1] + nextC.off - 33) - 1;
      Kit.bass(m, t, sd * 1.8);
    }
    if (this.drums) for (const [type, steps] of Object.entries(G.drums)) {
      if (steps.includes(step)) Kit.hit(type, t, type === 'h' && step % 4 !== 0 ? 0.7 : 1);
    }
  },
};

/* ---------- Écran Harmonie ---------- */
const HARMO = { tab: 'cycle', ci: 0, prog: 0, key: PROGS[0].key, bpm: PROGS[0].bpm, scale: PROGS[0].scales[0], nprog: 3, nkey: 0 };

const CIRCLE = [ // tonalités majeures en quintes, relatif mineur, index dans KEYS, armure
  ['Do', 'La', 0, 0], ['Sol', 'Mi', 7, 1], ['Ré', 'Si', 2, 2], ['La', 'Fa♯', 9, 3], ['Mi', 'Do♯', 4, 4], ['Si', 'Sol♯', 11, 5],
  ['Fa♯', 'Ré♯', 6, 6], ['Ré♭', 'Si♭', 1, -5], ['La♭', 'Fa', 8, -4], ['Mi♭', 'Do', 3, -3], ['Si♭', 'Sol', 10, -2], ['Fa', 'Ré', 5, -1],
];
const SHARPS = ['Fa♯', 'Do♯', 'Sol♯', 'Ré♯', 'La♯', 'Mi♯'], FLATS = ['Si♭', 'Mi♭', 'La♭', 'Ré♭', 'Sol♭', 'Do♭'];
const DIATONIC = [chd('I', 0, 0, 'maj'), chd('ii', 2, 1, 'min'), chd('iii', 4, 2, 'min'), chd('IV', 5, 3, 'maj'), chd('V', 7, 4, 'maj'), chd('vi', 9, 5, 'min'), chd('vii°', 11, 6, 'dim')];

function leaveHarmo() {
  PB.stop(); SC.chordPcs = null;
  const h = $('#harmo'); if (h) h.innerHTML = '';
}

function openHarmo(tab) {
  Amp.resume();
  Amp.stopAll(); stopScaleAnim();
  $('#lab').innerHTML = '';                 // un seul manche (#neck) dans la page
  if (tab) HARMO.tab = tab;
  renderHarmo();
  show('harmo');
}

function renderHarmo() {
  PB.stop(); SC.chordPcs = null;
  const tabs = [['cycle', 'Cycle des quintes'], ['prog', 'Progressions & playbacks'], ['nash', 'Système Nashville']];
  $('#harmo').innerHTML = `
    <header class="top">
      <div class="brand">
        <button class="icon-btn" id="hback" aria-label="Retour">←</button>
        <div><h1>Harmonie</h1><p>Comprendre les accords, puis jouer par-dessus.</p></div>
      </div>
      ${instrumentToggleHTML()}
    </header>
    <div class="tabs" role="tablist">${tabs.map(([k, n]) => `<button role="tab" data-htab="${k}" class="${HARMO.tab === k ? 'on' : ''}">${n}</button>`).join('')}</div>
    <div id="hbody"></div>`;
  $('#hback').addEventListener('click', () => { leaveHarmo(); renderHome(); show('home'); });
  bindInstrumentToggle(renderHarmo);
  $$('[data-htab]').forEach(b => b.addEventListener('click', () => {
    if (HARMO.tab === b.dataset.htab) return;
    HARMO.tab = b.dataset.htab; renderHarmo();
  }));
  ({ cycle: renderCycle, prog: renderProgs, nash: renderNash })[HARMO.tab]();
}

const lessons = cards => `<div class="lessons">${cards.map(([t, b]) => `<article class="lesson"><h3>${t}</h3><p>${b}</p></article>`).join('')}</div>`;

/* ----- Cycle des quintes ----- */
function arcPath(r1, r2, a0, a1) {
  const p = (r, a) => `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
  return `M${p(r2, a0)} A${r2} ${r2} 0 0 1 ${p(r2, a1)} L${p(r1, a1)} A${r1} ${r1} 0 0 0 ${p(r1, a0)} Z`;
}

function renderCycle() {
  $('#hbody').innerHTML = `
    <div class="cycle-layout">
      <div class="cycle-wrap"><svg id="circle" viewBox="-200 -200 400 400" role="img" aria-label="Cycle des quintes"></svg></div>
      <div class="cycle-side lab-info" id="cycleinfo"></div>
    </div>
    ${lessons([
      ['Le principe', 'Dans le sens des aiguilles d’une montre, chaque tonalité est une <b>quinte au-dessus</b> de la précédente et gagne un dièse. Dans l’autre sens, on monte de quartes et on gagne des bémols. Au bout de 12 pas, on retombe sur Do.'],
      ['Les voisins s’entendent bien', 'Deux tonalités voisines ne diffèrent que d’<b>une seule note</b>. C’est pour ça qu’une modulation vers un voisin passe tout en douceur.'],
      ['Trouver les accords d’un morceau', 'Les accords <b>IV – I – V</b> sont côte à côte, et leurs relatifs mineurs <b>ii – vi – iii</b> juste en dessous. Si tu connais la tonalité, tu tiens les 6 accords les plus probables d’une chanson.'],
      ['Le moteur du jazz', 'V → I, c’est un pas dans le sens inverse des aiguilles ; <b>ii – V – I</b>, deux pas. Les grilles de jazz « descendent » le cercle : vi – ii – V – I.'],
      ['L’ordre des altérations', 'Dièses : <b>Fa Do Sol Ré La Mi Si</b>. Bémols : l’ordre inverse, <b>Si Mi La Ré Sol Do Fa</b>. Le cercle te les donne dans l’ordre.'],
    ])}`;
  drawCircle();
  cycleInfo();
}

function drawCircle(lit = -1) {
  const sel = HARMO.ci, step = Math.PI / 6;
  const dia = i => [mod12(sel - 1 + 12), sel, (sel + 1) % 12].includes(i);
  let h = '';
  CIRCLE.forEach(([maj, min, , acc], i) => {
    const a = i * step - Math.PI / 2, a0 = a - step / 2 + 0.01, a1 = a + step / 2 - 0.01;
    const oc = i === sel ? 'sel' : dia(i) ? 'dia' : '';
    const ic = i === sel ? 'rel' : dia(i) ? 'dia' : '';
    h += `<path class="wedge outer ${oc} ${i === lit ? 'lit' : ''}" data-ci="${i}" d="${arcPath(118, 185, a0, a1)}"/>`;
    h += `<path class="wedge inner ${ic}" data-ci="${i}" data-minor="1" d="${arcPath(70, 116, a0, a1)}"/>`;
    const tx = r => (r * Math.cos(a)).toFixed(1), ty = r => (r * Math.sin(a)).toFixed(1);
    h += `<text class="wl maj ${oc}" x="${tx(150)}" y="${+ty(150) + 2}">${maj}</text>`;
    h += `<text class="wl accn" x="${tx(150)}" y="${+ty(150) + 17}">${acc === 0 ? '' : acc > 0 ? acc + '♯' : -acc + '♭'}</text>`;
    h += `<text class="wl min ${ic}" x="${tx(93)}" y="${+ty(93) + 4}">${min}m</text>`;
  });
  const [maj, , , acc] = CIRCLE[sel];
  h += `<circle r="66" class="hub"/><text class="hub-t" y="-4">${maj}</text><text class="hub-s" y="18">${acc === 0 ? 'aucune altération' : (acc > 0 ? acc + ' dièse' : -acc + ' bémol') + (Math.abs(acc) > 1 ? 's' : '')}</text>`;
  const svg = $('#circle'); svg.innerHTML = h;
  $$('.wedge', svg).forEach(w => w.addEventListener('click', () => {
    HARMO.ci = +w.dataset.ci;
    drawCircle(); cycleInfo();
    const k = CIRCLE[HARMO.ci][2];
    playChord(k, w.dataset.minor ? DIATONIC[5] : DIATONIC[0]);
  }));
}

function cycleInfo() {
  const [maj, min, k, acc] = CIRCLE[HARMO.ci];
  const alt = acc > 0 ? SHARPS.slice(0, acc) : FLATS.slice(0, -acc);
  $('#cycleinfo').innerHTML = `
    <h3 class="ci-title">${maj} majeur <span>· relatif : ${min} mineur</span></h3>
    <p class="lab-alt">Armure : <b>${alt.length ? alt.join(' ') : 'aucune altération'}</b></p>
    <div class="dia-chords">${DIATONIC.map((c, i) => `<button class="dchord ${[0, 3, 4].includes(i) ? 'major' : ''}" data-d="${i}"><span>${c.roman}</span><b>${chordName(k, c)}</b></button>`).join('')}</div>
    <p class="lab-alt">Touche un accord pour l’entendre. Sur le cercle, les 6 premiers sont voisins : IV à gauche, V à droite, leurs relatifs juste en dessous.</p>
    <div class="lab-actions">
      <button class="btn primary" id="cad">▶ Cadence I – IV – V – I</button>
      <button class="btn" data-tour="1">↻ Tour des quintes</button>
      <button class="btn" data-tour="-1">↺ Tour des quartes</button>
    </div>`;
  $$('.dchord').forEach(b => b.addEventListener('click', () => playChord(k, DIATONIC[+b.dataset.d])));
  $('#cad').addEventListener('click', () => {
    Amp.stopAll(); const t = Amp.now + 0.05;
    [0, 3, 4, 0].forEach((d, i) => playChord(k, DIATONIC[d], t + i * 0.7, i === 3 ? 2.4 : 0.8));
  });
  $$('[data-tour]').forEach(b => b.addEventListener('click', () => tour(+b.dataset.tour)));
}

let tourTimers = [];
function tour(dir) {
  tourTimers.forEach(clearTimeout); tourTimers = [];
  Amp.stopAll();
  const t = Amp.now + 0.05, start = HARMO.ci;
  for (let j = 0; j <= 12; j++) {
    const ci = mod12(start + dir * j);
    playChord(CIRCLE[ci][2], DIATONIC[0], t + j * 0.55, j === 12 ? 2.4 : 0.6);
    tourTimers.push(setTimeout(() => { if ($('#circle')) drawCircle(ci); }, j * 550 + 50));
  }
  tourTimers.push(setTimeout(() => { if ($('#circle')) drawCircle(); }, 13 * 550 + 400));
}

/* ----- Progressions & playbacks ----- */
function renderProgs() {
  $('#hbody').innerHTML = `
    <p class="intro-txt">Choisis une grille, lance le playback et improvise avec la gamme affichée. Les notes <span class="ct-sample">entourées de doré</span> sont celles de l’accord en cours : vise-les sur les temps forts.</p>
    <div class="prog-grid">${PROGS.map((p, i) => `
      <button class="prog-card ${i === HARMO.prog ? 'on' : ''}" data-prog="${i}">
        <span class="pc-style">${p.style}</span><b>${p.name}</b>
      </button>`).join('')}</div>
    <section class="prog-panel lab-info" id="progpanel"></section>`;
  $$('[data-prog]').forEach(b => b.addEventListener('click', () => {
    PB.stop();
    const p = PROGS[+b.dataset.prog];
    Object.assign(HARMO, { prog: +b.dataset.prog, key: p.key, bpm: p.bpm, scale: p.scales[0] });
    SC.pos = 1;
    $$('[data-prog]').forEach(x => x.classList.toggle('on', x === b));
    progPanel();
    $('#progpanel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));
  progPanel();
}

function syncScale() {
  SC.scale = HARMO.scale; SC.key = HARMO.key;
  if (SC.pos > positionsOf(SC.scale)) SC.pos = 1;
  LAB.mode = 'scale';
}

function progPanel() {
  const p = PROGS[HARMO.prog];
  syncScale();
  const others = Object.keys(SCALES).filter(k => !p.scales.includes(k));
  $('#progpanel').innerHTML = `
    <div class="pp-head"><span class="badge">${p.style}</span><h2>${p.name}</h2></div>
    <p class="lab-where">${p.desc}</p>
    <p class="lab-alt">${p.why}</p>
    <div class="bars" id="bars"></div>
    <div class="pp-controls">
      <button class="btn primary big" id="pbtoggle">▶ Lancer le playback</button>
      <label class="field"><span>Tonalité</span><select id="pbkey">${KEYS.map(([n], i) => `<option value="${i}" ${i === HARMO.key ? 'selected' : ''}>${n}${p.chords[0].off === 0 && ['min', 'm7'].includes(p.chords[0].q) ? ' mineur' : ''}</option>`).join('')}</select></label>
      <label class="field"><span>Tempo : <b id="bpmv">${HARMO.bpm}</b></span><input type="range" id="pbbpm" min="50" max="180" value="${HARMO.bpm}"></label>
      <div class="pp-toggles">
        <label class="toggle"><input type="checkbox" id="pbdrums" ${PB.drums ? 'checked' : ''}> Batterie</label>
        <label class="toggle"><input type="checkbox" id="pbbass" ${PB.bass ? 'checked' : ''}> Basse</label>
      </div>
    </div>
    <div class="sc-row">
      <label class="field"><span>Gamme pour improviser</span>
        <select id="pbscale">
          <optgroup label="Conseillées">${p.scales.map(k => `<option value="${k}" ${k === HARMO.scale ? 'selected' : ''}>${SCALES[k].name}</option>`).join('')}</optgroup>
          <optgroup label="Autres">${others.map(k => `<option value="${k}" ${k === HARMO.scale ? 'selected' : ''}>${SCALES[k].name}</option>`).join('')}</optgroup>
        </select>
      </label>
    </div>
    <div class="lab-tools" id="pbpos"></div>
    <div class="neck-wrap"><svg id="neck" viewBox="0 0 ${NECK.W} ${NECK.H + 22}" role="img" aria-label="Manche de guitare"></svg></div>`;
  drawBars();
  drawPos();
  drawNeck();

  $('#pbtoggle').addEventListener('click', () => {
    if (PB.on) { PB.stop(); SC.chordPcs = null; markChordTones(); markBar(-1); $('#pbtoggle').textContent = '▶ Lancer le playback'; return; }
    PB.start(p, HARMO.key, HARMO.bpm, bar => { markBar(bar); SC.chordPcs = chordPcs(HARMO.key, p.chords[bar]); markChordTones(); });
    $('#pbtoggle').textContent = '■ Stop';
  });
  $('#pbkey').addEventListener('change', e => {
    HARMO.key = +e.target.value; PB.key = HARMO.key;
    syncScale(); drawBars(); drawScaleDots();
  });
  $('#pbbpm').addEventListener('input', e => { HARMO.bpm = +e.target.value; PB.bpm = HARMO.bpm; $('#bpmv').textContent = HARMO.bpm; });
  $('#pbdrums').addEventListener('change', e => { PB.drums = e.target.checked; });
  $('#pbbass').addEventListener('change', e => { PB.bass = e.target.checked; });
  $('#pbscale').addEventListener('change', e => { HARMO.scale = e.target.value; syncScale(); drawPos(); drawScaleDots(); });
}

// Allume les notes de l'accord en cours sans redessiner le manche
function markChordTones() {
  const pcs = SC.chordPcs || [];
  document.querySelectorAll('#neck .sdot').forEach(d => d.classList.toggle('ct', pcs.includes(+d.dataset.pc)));
  document.querySelectorAll('#neck .ghost').forEach(d => d.classList.toggle('gct', pcs.includes(+d.dataset.pc)));
}

function drawBars() {
  const p = PROGS[HARMO.prog];
  $('#bars').innerHTML = p.chords.map((c, i) => `
    <div class="bar" data-bar="${i}"><span class="roman">${c.roman}</span><b>${chordName(HARMO.key, c)}</b><span class="nash">${nashName(c)}</span></div>`).join('');
  if (PB.on) markBar(PB.bar);
}
function markBar(i) { $$('#bars .bar').forEach(b => b.classList.toggle('on', +b.dataset.bar === i)); }

function drawPos() {
  const caged = SCALES[SC.scale].caged && !isPiano();
  $('#pbpos').innerHTML = `
    ${isPiano() ? '' : `<div class="seg" role="group" aria-label="Position"><span class="seg-label">Position</span>
      ${Array.from({ length: positionsOf(SC.scale) }, (_, i) => `<button data-hpos="${i + 1}" class="${SC.pos === i + 1 ? 'on' : ''}">${i + 1}${isCaged(SC.scale) ? `<small>${CAGED_SHAPES[i]}</small>` : ''}</button>`).join('')}
    </div>`}
    ${caged ? `<div class="seg" role="group" aria-label="Système">
      <button data-hsys="3nps" class="${SC.system === '3nps' ? 'on' : ''}">3 notes/corde</button>
      <button data-hsys="caged" class="${SC.system === 'caged' ? 'on' : ''}">CAGED</button></div>` : ''}
    <div class="seg" role="group" aria-label="Étiquettes">
      <button data-hlabel="note" class="${SC.label === 'note' ? 'on' : ''}">Notes</button>
      <button data-hlabel="deg" class="${SC.label === 'deg' ? 'on' : ''}">Degrés</button>
    </div>`;
  $$('[data-hpos]').forEach(b => b.addEventListener('click', () => { SC.pos = +b.dataset.hpos; drawPos(); drawScaleDots(); scrollNeckToPos(); }));
  $$('[data-hsys]').forEach(b => b.addEventListener('click', () => { SC.system = b.dataset.hsys; if (SC.pos > positionsOf(SC.scale)) SC.pos = 1; drawPos(); drawScaleDots(); }));
  $$('[data-hlabel]').forEach(b => b.addEventListener('click', () => { SC.label = b.dataset.hlabel; drawPos(); drawScaleDots(); }));
}

function scrollNeckToPos() {
  if (isPiano()) return scrollToMidi(scalePosition()[0].m + 6);
  const wrap = $('.neck-wrap'), svg = $('#neck');
  if (!wrap || !svg || wrap.scrollWidth <= wrap.clientWidth) return;
  const fr = scalePosition().map(n => n.f);
  const mid = (fretCenter(Math.min(...fr)) + fretCenter(Math.max(...fr))) / 2 / NECK.W * svg.getBoundingClientRect().width;
  wrap.scrollTo({ left: Math.max(0, mid - wrap.clientWidth / 2), behavior: 'smooth' });
}

/* ----- Système Nashville ----- */
function renderNash() {
  $('#hbody').innerHTML = `
    ${lessons([
      ['Le principe', 'Au lieu d’écrire le nom des accords, on écrit leur <b>degré</b> dans la gamme majeure de la tonalité. En Do : Do = <b>1</b>, Fa = <b>4</b>, Sol = <b>5</b>. Né à Nashville dans les studios des années 50, il permet à des musiciens de jouer un morceau entendu une seule fois.'],
      ['Pourquoi c’est génial', 'Le chanteur veut un ton plus bas ? <b>La grille ne change pas</b>, seuls les noms des accords changent. Essaie avec la démo ci-dessous en changeant de tonalité.'],
    ])}
    <section class="nash-demo lab-info">
      <h3>Démo : une grille, toutes les tonalités</h3>
      <div class="sc-row">
        <label class="field"><span>Grille</span><select id="nsel">${PROGS.map((p, i) => `<option value="${i}" ${i === HARMO.nprog ? 'selected' : ''}>${p.style} — ${p.name}</option>`).join('')}</select></label>
        <label class="field"><span>Tonalité</span><select id="nkey">${KEYS.map(([n], i) => `<option value="${i}" ${i === HARMO.nkey ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      </div>
      <div class="chart" id="nchart"></div>
      <div class="lab-actions"><button class="btn primary" id="nplay">▶ Jouer la grille</button></div>
      <h4>Les 7 chiffres dans cette tonalité</h4>
      <div class="dia-chords" id="ndia"></div>
    </section>
    <section class="lab-info nash-symbols">
      <h3>Les symboles à connaître</h3>
      <dl>
        <dt><span class="nn">6-</span> ou <span class="nn">6m</span></dt><dd>Accord <b>mineur</b> (ici sur le 6e degré). En Do : La mineur.</dd>
        <dt><span class="nn">5⁷</span></dt><dd>Accord de <b>septième de dominante</b>. En Do : Sol7.</dd>
        <dt><span class="nn">1Δ⁷</span> · <span class="nn">2-⁷</span> · <span class="nn">7°</span></dt><dd>Majeur 7, mineur 7, diminué : on ajoute la couleur au chiffre.</dd>
        <dt><span class="nn">♭7</span> · <span class="nn">♭3</span></dt><dd>Accord bâti sur un degré <b>abaissé</b>, emprunté à une autre gamme. En Do : ♭7 = Si♭.</dd>
        <dt><span class="nn">1/3</span></dt><dd>Accord de 1 avec la <b>3 à la basse</b> (renversement). En Do : Do/Mi.</dd>
        <dt><span class="nn"><u>1 4</u></span></dt><dd>Deux chiffres <b>soulignés</b> (ou entre parenthèses) se partagent la mesure, 2 temps chacun. Sinon, <b>un chiffre = une mesure</b>.</dd>
        <dt><span class="nn diamond">1</span></dt><dd>Chiffre dans un <b>losange</b> : on plaque l’accord et on le laisse sonner.</dd>
        <dt><span class="nn">^5</span></dt><dd><b>« Push »</b> : l’accord est anticipé, joué juste avant la barre de mesure.</dd>
      </dl>
    </section>
    ${lessons([
      ['Et en mineur ?', 'Deux écoles. Soit on garde la tonalité relative majeure (la tonique mineure s’écrit <b>6-</b>), soit on prend la tonique mineure comme <b>1-</b> et on note ♭3, ♭6, ♭7. Ici, on utilise la 2e méthode, plus parlante pour un guitariste.'],
      ['Lire une grille', 'On écrit la tonalité et la mesure en haut (« Clé : Sol · 4/4 »), puis les sections (Intro, Couplet, Refrain) en lignes de 4 mesures. Les chiffres romains (I, IV, V) disent la même chose : Nashville, c’est leur version rapide et sans majuscules.'],
    ])}`;
  const draw = () => {
    const p = PROGS[HARMO.nprog], k = HARMO.nkey;
    $('#nchart').innerHTML = `<div class="chart-head">Clé : <b>${KEYS[k][0]}</b> · 4/4 · ${p.style}</div>
      <div class="chart-grid">${p.chords.map(c => `<div class="cbar"><span class="nn big">${nashName(c)}</span><span class="cname">${chordName(k, c)}</span></div>`).join('')}</div>`;
    $('#ndia').innerHTML = DIATONIC.map(c => `<button class="dchord" data-nd="${c.roman}"><span>${nashName(c)}</span><b>${chordName(k, c)}</b></button>`).join('');
    $$('#ndia .dchord').forEach(b => b.addEventListener('click', () => playChord(HARMO.nkey, DIATONIC.find(c => c.roman === b.dataset.nd))));
  };
  draw();
  $('#nsel').addEventListener('change', e => { HARMO.nprog = +e.target.value; if (PB.on) { PB.stop(); $('#nplay').textContent = '▶ Jouer la grille'; } draw(); });
  $('#nkey').addEventListener('change', e => { HARMO.nkey = +e.target.value; PB.key = HARMO.nkey; draw(); });
  $('#nplay').addEventListener('click', () => {
    if (PB.on) { PB.stop(); $$('#nchart .cbar').forEach(b => b.classList.remove('on')); $('#nplay').textContent = '▶ Jouer la grille'; return; }
    const p = PROGS[HARMO.nprog];
    PB.start(p, HARMO.nkey, p.bpm, bar => $$('#nchart .cbar').forEach((b, i) => b.classList.toggle('on', i === bar)));
    $('#nplay').textContent = '■ Stop';
  });
}
