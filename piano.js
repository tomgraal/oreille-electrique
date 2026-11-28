'use strict';

/* =========================================================
   L'Oreille Électrique — mode piano : clavier à la place du manche
   ========================================================= */

const PK = { lo: 36, hi: 84 };                          // Do1 → Do5 (notation française : Do3 = do central)
const WHITE_PC = [0, 2, 4, 5, 7, 9, 11];
const isWhite = m => WHITE_PC.includes(mod12(m));
const isPiano = () => Amp.inst === 'piano';
const octName = m => noteName(m) + (Math.floor(m / 12) - 2);

function keyGeom() {
  if (keyGeom.cache) return keyGeom.cache;
  const whites = []; for (let m = PK.lo; m <= PK.hi; m++) if (isWhite(m)) whites.push(m);
  const ww = NECK.W / whites.length, bw = ww * 0.62, bh = NECK.H * 0.62;
  const keys = {};
  whites.forEach((m, i) => { keys[m] = { x: i * ww, w: ww, h: NECK.H, cx: i * ww + ww / 2, cy: NECK.H - 24, white: true }; });
  for (let m = PK.lo; m <= PK.hi; m++) if (!isWhite(m)) {
    const left = keys[m - 1];
    keys[m] = { x: left.x + ww - bw / 2, w: bw, h: bh, cx: left.x + ww, cy: bh - 18, white: false };
  }
  return (keyGeom.cache = { keys, ww, bh });
}

function drawKeyboard() {
  const { keys } = keyGeom(), H = NECK.H;
  let g = `<rect x="0" y="0" width="${NECK.W}" height="${H}" rx="6" fill="#0f0c09"/>`;
  for (let m = PK.lo; m <= PK.hi; m++) if (keys[m].white) {
    const k = keys[m];
    g += `<rect class="key white" data-m="${m}" x="${k.x + 1}" y="0" width="${k.w - 2}" height="${H}" rx="4"><title>${octName(m)}</title></rect>`;
    if (mod12(m) === 0) g += `<text class="koct" x="${k.cx}" y="${H + 15}">${octName(m)}</text>`;
    if (LAB.names && LAB.mode === 'int') g += `<text class="kname" x="${k.cx}" y="${H - 52}">${noteName(m)}</text>`;
  }
  for (let m = PK.lo; m <= PK.hi; m++) if (!keys[m].white) {
    const k = keys[m];
    g += `<rect class="key black" data-m="${m}" x="${k.x}" y="0" width="${k.w}" height="${k.h}" rx="3"><title>${octName(m)}</title></rect>`;
  }
  g += `<g id="dots"></g>`;
  const svg = $('#neck');
  svg.classList.add('piano');
  svg.innerHTML = g;
  $$('.key', svg).forEach(r => r.addEventListener('click', () => {
    const m = +r.dataset.m;
    if (LAB.mode === 'scale') { tapKey(m); return; }
    LAB.sel = { m };
    updateLab(true);
  }));
  drawDots();
}

function pianoMark(m, cls, label, attrs = '') {
  const k = keyGeom().keys[m]; if (!k) return '';
  return `<g class="dot ${cls}" ${attrs}><circle cx="${k.cx}" cy="${k.cy}" r="${k.white ? 14 : 12}"/><text x="${k.cx}" y="${k.cy + 4}">${label}</text></g>`;
}

function scrollToMidi(m) {
  const wrap = $('.neck-wrap'), svg = $('#neck'), k = keyGeom().keys[m];
  if (!wrap || !svg || !k || wrap.scrollWidth <= wrap.clientWidth) return;
  const x = k.cx / NECK.W * svg.getBoundingClientRect().width;
  wrap.scrollTo({ left: Math.max(0, x - wrap.clientWidth / 2), behavior: 'smooth' });
}

/* ----- Intervalles ----- */
function pianoTargets() {
  const a = LAB.sel.m, b = a + (LAB.dir === 'up' ? 1 : -1) * INTERVALS[LAB.key].s;
  return { a, b, pos: b >= PK.lo && b <= PK.hi ? [{ m: b }] : [] };
}
function drawPianoIntervalDots(t) {
  let h = '';
  if (t.pos.length) h += pianoMark(t.b, 'target', noteName(t.b));
  h += pianoMark(t.a, 'root', noteName(t.a));
  $('#dots').innerHTML = h;
}
function pianoWhereHTML(t) {
  const I = INTERVALS[LAB.key];
  return t.pos.length
    ? `${octName(t.a)} → ${octName(t.b)} <em>(${I.s} demi-ton${I.s > 1 ? 's' : ''} ${LAB.dir === 'up' ? 'plus haut' : 'plus bas'} : ${I.s} touche${I.s > 1 ? 's' : ''} plus loin, noires comprises)</em>`
    : `${octName(t.a)} → <em>cette note sort du clavier, choisis une note plus ${LAB.dir === 'up' ? 'grave' : 'aiguë'}.</em>`;
}

/* ----- Gammes : une octave jouable + toute la gamme sur le clavier ----- */
function pianoScaleNotes() {
  const S = SCALES[SC.scale], keyPc = KEYS[SC.key][1];
  const t0 = 48 + mod12(keyPc - 48);
  const notes = S.iv.map((iv, i) => ({ m: t0 + iv, iv, st: S.st[i], blue: !!(S.blue && S.blue.includes(iv)) }));
  notes.push({ m: t0 + 12, iv: 0, st: 0 });
  notes.forEach(n => { n.name = spell(SC.key, n.iv, n.st); n.deg = degreeLabel(n.iv, n.st); n.root = n.iv === 0; });
  return notes;
}
function drawPianoScaleDots() {
  const g = $('#dots'); if (!g) return;
  const S = SCALES[SC.scale], keyPc = KEYS[SC.key][1], notes = pianoScaleNotes(), keys = keyGeom().keys;
  const main = new Set(notes.map(n => n.m)), pcs = SC.chordPcs || [];
  let h = '';
  for (let m = PK.lo; m <= PK.hi; m++) {
    const iv = mod12(m - keyPc);
    if (main.has(m) || !S.iv.includes(iv)) continue;
    h += `<circle class="ghost ${iv === 0 ? 'groot' : ''} ${pcs.includes(mod12(m)) ? 'gct' : ''}" data-pc="${mod12(m)}" cx="${keys[m].cx}" cy="${keys[m].cy}" r="6"/>`;
  }
  notes.forEach((n, i) => {
    const cls = 'sdot ' + (n.root ? 'root' : n.blue ? 'bluen' : 'scale') + (pcs.includes(mod12(n.m)) ? ' ct' : '');
    h += pianoMark(n.m, cls, SC.label === 'note' ? n.name : n.deg, `data-i="${i}" data-pc="${mod12(n.m)}"`);
  });
  g.innerHTML = h;
}
function tapKey(m) {
  Amp.resume(); if (!(typeof PB !== 'undefined' && PB.on)) Amp.stopAll(); stopScaleAnim();
  Amp.note(m, Amp.now + 0.03, 1.6, 0.8);
  const i = pianoScaleNotes().findIndex(n => n.m === m);
  if (i >= 0) { const d = $(`#dots [data-i="${i}"]`); if (d) { d.classList.add('lit'); scaleTimers.push(setTimeout(() => d.classList.remove('lit'), 500)); } }
}

/* ----- Choix de l'instrument ----- */
function instrumentToggleHTML() {
  return `<div class="seg inst-toggle" role="group" aria-label="Instrument">
    <button data-inst="guitar" class="${isPiano() ? '' : 'on'}">🎸 Guitare</button>
    <button data-inst="piano" class="${isPiano() ? 'on' : ''}">🎹 Piano</button>
  </div>`;
}
function bindInstrumentToggle(rerender) {
  $$('[data-inst]').forEach(b => b.addEventListener('click', async () => {
    const inst = b.dataset.inst;
    if (inst === Amp.inst) return;
    $$('[data-inst]').forEach(x => { x.disabled = true; });
    Amp.stopAll(); if (typeof PB !== 'undefined') PB.stop();
    try {
      await Amp.setInstrument(inst, p => toast(`Chargement du ${inst === 'piano' ? 'piano' : 'guitare'}… ${Math.round(p * 100)} %`));
      state.instrument = inst; save();
      LAB.sel = null; keyGeom.cache = null;
      toast(inst === 'piano' ? '🎹 Mode piano' : '🎸 Mode guitare');
      Amp.strum(voicing(48, 'maj'), Amp.now + 0.05, 2, 0.02, 0.5);
    } catch (e) {
      console.error(e); toast('Impossible de charger les sons');
    }
    rerender();
  }));
}
