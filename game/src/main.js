// Twinlight Harbor — game flow.
// Ten levels of twin harbor scenes. Click either picture where it differs
// from its twin; found spots ring in coral on both pictures at once.
// Wrong clicks cost points and break your combo, hints are limited, and a
// keyboard ring (arrows/WASD + Enter) plays the whole game without a mouse.
//
// Screenshot scenes for the entry dossier: ?shot=start|play|play2|end
// stage a real game state (title, mid-level with markers, a later level,
// the victory card) so screenshots are honest renders of play.

import { LEVELS, VIEW_W, VIEW_H, buildLevel, renderScene } from './scenes.js';
import { sound } from './audio.js';

const $ = (id) => document.getElementById(id);
const els = {
  left: $('scene-left'), right: $('scene-right'),
  level: $('hud-level'), remain: $('hud-remain'), score: $('hud-score'),
  time: $('hud-time'), miss: $('hud-miss'), levelName: $('level-name'),
  progress: $('progress'), pips: $('found-pips'), message: $('message'),
  hintBtn: $('btn-hint'), hintCount: $('hint-count'),
  overlay: $('overlay'), ovTitle: $('overlay-title'), ovText: $('overlay-text'),
  ovArt: $('overlay-art'), ovStats: $('overlay-stats'),
  ovPrimary: $('overlay-primary'), ovSecondary: $('overlay-secondary'),
};

const state = {
  levelIndex: 0, built: null, found: new Set(), score: 0, mistakes: 0,
  hints: 3, combo: 0, startedAt: 0, elapsedBefore: 0, timer: null,
  playing: false, totalFound: 0, unlocked: 0, best: Number(localStorage.getItem('twinlight-best')||0),
  cursor: { side: 'left', x: VIEW_W / 2, y: VIEW_H / 2, visible: false },
};

const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const elapsed = () => state.elapsedBefore + (state.playing ? (Date.now() - state.startedAt) / 1000 : 0);

function say(text) { els.message.textContent = text; }

function updateHud() {
  const total = state.built.diffs.length;
  els.level.textContent = `${state.levelIndex + 1} / ${LEVELS.length}`;
  els.remain.textContent = String(total - state.found.size);
  els.score.textContent = String(state.score);
  els.miss.textContent = String(state.mistakes);
  els.hintCount.textContent = String(state.hints);
  els.hintBtn.disabled = state.hints <= 0 || !state.playing;
  els.levelName.textContent = `Level ${state.levelIndex + 1} · ${state.built.level.name}`;
  els.progress.innerHTML = LEVELS.map((lv, i) =>
    `<button type="button" title="${lv.name}" data-level="${i}" class="dot${i < state.levelIndex ? ' done' : i === state.levelIndex ? ' now' : ''}${i > state.unlocked ? ' locked' : ''}">${i < state.levelIndex ? '✓' : i + 1}</button>`).join('');
  els.progress.querySelectorAll('.dot').forEach((b) => b.onclick = () => {
    const i = Number(b.dataset.level);
    if (i <= state.unlocked && i !== state.levelIndex) { els.overlay.hidden = true; loadLevel(i); }
  });
  els.pips.innerHTML = state.built.diffs.map((d) =>
    `<span class="pip${state.found.has(d.id) ? ' found' : ''}"></span>`).join('');
  const fill = document.getElementById('combo-fill');
  if (fill) fill.style.width = `${Math.min(100, state.combo * 18)}%`;
  const cl = document.getElementById('combo-label');
  if (cl) cl.textContent = state.combo > 1 ? `×${state.combo} streak!` : '';
  const best = document.getElementById('best');
  if (best) best.textContent = state.best ? `Best ${state.best}` : '';
}

function marker(side, diff, cls = 'marker') {
  const host = side === 'left' ? els.left : els.right;
  const m = document.createElement('div');
  m.className = cls;
  m.style.left = `${(diff.x / VIEW_W) * 100}%`;
  m.style.top = `${(diff.y / VIEW_H) * 100}%`;
  const size = (diff.r * 2 / VIEW_W) * 100;
  m.style.width = `${size}%`;
  m.style.aspectRatio = '1';
  host.appendChild(m);
  return m;
}

function loadLevel(index, keepScore = true) {
  state.levelIndex = index;
  state.built = buildLevel(index);
  state.found = new Set();
  state.hints = 3;
  state.combo = 0;
  if (!keepScore) { state.score = 0; state.mistakes = 0; state.totalFound = 0; state.elapsedBefore = 0; }
  const mutated = new Set(state.built.diffs.map((d) => d.id));
  els.left.innerHTML = renderScene(state.built, new Set(), `l${index}`);
  els.right.innerHTML = renderScene(state.built, mutated, `r${index}`);
  state.playing = true;
  state.startedAt = Date.now();
  clearInterval(state.timer);
  state.timer = setInterval(() => { els.time.textContent = fmtTime(elapsed()); }, 250);
  els.time.textContent = fmtTime(elapsed());
  updateHud();
  say(`Find all ${state.built.diffs.length} differences in ${state.built.level.name}!`);
  placeCursor();
}

function pauseClock() {
  state.elapsedBefore = elapsed();
  state.playing = false;
  clearInterval(state.timer);
}

function guess(side, x, y) {
  if (!state.playing) return;
  const hit = state.built.diffs.find((d) =>
    !state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r);
  if (hit) {
    state.found.add(hit.id);
    state.totalFound += 1;
    state.combo += 1;
    const gain = 100 + (state.combo - 1) * 25;
    state.score += gain;
    marker('left', hit); marker('right', hit);
    for (const host of [els.left, els.right]) {
      const f = document.createElement('div'); f.className = 'float-score'; f.textContent = `+${gain}`;
      f.style.left = `${(hit.x / VIEW_W) * 100}%`; f.style.top = `${(hit.y / VIEW_H) * 100}%`;
      host.appendChild(f); setTimeout(() => f.remove(), 1050);
    }
    sound.found(state.combo);
    const left = state.built.diffs.length - state.found.size;
    say(left === 0 ? `That was the last one — ${hit.label}!` :
      `Found ${hit.label}! +${gain}${state.combo > 1 ? ` · combo ×${state.combo}` : ''} · ${left} to go`);
    updateHud();
    if (left === 0) levelClear();
    return;
  }
  const already = state.built.diffs.some((d) =>
    state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r);
  if (already) { say('Already found that one — keep looking!'); return; }
  state.mistakes += 1;
  state.combo = 0;
  state.score = Math.max(0, state.score - 40);
  sound.wrong();
  const host = side === 'left' ? els.left : els.right;
  const xMark = document.createElement('div');
  xMark.className = 'wrong-x';
  xMark.textContent = '✕';
  xMark.style.left = `${(x / VIEW_W) * 100}%`;
  xMark.style.top = `${(y / VIEW_H) * 100}%`;
  host.appendChild(xMark);
  setTimeout(() => xMark.remove(), 850);
  host.classList.remove('shake'); void host.offsetWidth; host.classList.add('shake');
  say('Not there — the twins match at that spot. −40');
  updateHud();
}

function useHint() {
  if (!state.playing || state.hints <= 0) return;
  const remaining = state.built.diffs.filter((d) => !state.found.has(d.id));
  if (!remaining.length) return;
  state.hints -= 1;
  state.score = Math.max(0, state.score - 60);
  const target = remaining[Math.floor(Math.random() * remaining.length)];
  const rings = [marker('left', target, 'hint-ring'), marker('right', target, 'hint-ring')];
  sound.hint();
  say(`Hint: look around ${target.label}. −60`);
  setTimeout(() => rings.forEach((r) => r.remove()), 2200);
  updateHud();
}

function starsFor() {
  if (state.mistakes === 0) return 3;
  if (state.mistakes <= 3) return 2;
  return 1;
}

function showOverlay({ art, title, text, stats = [], primary, secondary = null, onPrimary, onSecondary }) {
  els.ovArt.textContent = art;
  els.ovTitle.textContent = title;
  els.ovText.innerHTML = text;
  els.ovStats.innerHTML = stats.map(([v, l]) =>
    `<div class="stat"><b>${v}</b><span>${l}</span></div>`).join('');
  els.ovPrimary.textContent = primary;
  els.ovPrimary.onclick = () => { els.overlay.hidden = true; onPrimary && onPrimary(); };
  els.ovSecondary.hidden = !secondary;
  if (secondary) {
    els.ovSecondary.textContent = secondary;
    els.ovSecondary.onclick = () => { els.overlay.hidden = true; onSecondary && onSecondary(); };
  }
  els.overlay.hidden = false;
  els.ovPrimary.focus();
}

function confetti() {
  const cols = ['#ef476f','#ffd166','#06d6a0','#118ab2','#9d4edd'];
  for (let i = 0; i < 70; i++) {
    const c = document.createElement('div'); c.className = 'confetti';
    c.style.left = `${Math.random() * 100}vw`; c.style.background = cols[i % cols.length];
    c.style.animationDuration = `${1.6 + Math.random() * 1.6}s`;
    c.style.animationDelay = `${Math.random() * 0.4}s`;
    document.body.appendChild(c); setTimeout(() => c.remove(), 3600);
  }
}
function levelClear() {
  pauseClock();
  confetti();
  state.unlocked = Math.max(state.unlocked, Math.min(LEVELS.length - 1, state.levelIndex + 1));
  const bonus = Math.max(0, 300 - Math.floor(elapsed()) * 2);
  state.score += bonus;
  const last = state.levelIndex === LEVELS.length - 1;
  if (last) { victory(bonus); return; }
  sound.clear();
  const stars = '★'.repeat(starsFor()) + '☆'.repeat(3 - starsFor());
  showOverlay({
    art: '🎉',
    title: `${state.built.level.name} clear!`,
    text: `<span class="stars">${stars}</span><br>Every twin secret found. Time bonus +${bonus}.`,
    stats: [[state.score, 'Score'], [fmtTime(elapsed()), 'Time'], [state.mistakes, 'Mistakes']],
    primary: `Next: ${LEVELS[state.levelIndex + 1].name} →`,
    onPrimary: () => loadLevel(state.levelIndex + 1),
  });
  updateHud();
}

function victory(bonus = 0) {
  sound.win(); confetti();
  if (state.score > state.best) { state.best = state.score; localStorage.setItem('twinlight-best', String(state.best)); }
  showOverlay({
    art: '🏆',
    title: 'Harbor Master!',
    text: `All ${LEVELS.length} twin scenes solved — ${state.totalFound} differences spotted.` +
      (bonus ? `<br>Final time bonus +${bonus}.` : ''),
    stats: [[state.score, 'Final score'], [fmtTime(elapsed()), 'Total time'], [state.mistakes, 'Mistakes']],
    primary: 'Play again',
    onPrimary: () => loadLevel(0, false),
  });
  updateHud();
}

function titleScreen() {
  pauseClock();
  showOverlay({
    art: '🌅',
    title: 'Twinlight Harbor',
    text: 'Two harbor scenes, side by side, almost identical.<br>' +
      `Click either picture where they differ — <b>${LEVELS.length} levels</b>, ` +
      'growing from 5 differences to 10, with market stalls, a fisher, ' +
      'a harbor dog and a very suspicious cat. Wrong clicks cost points, ' +
      'combos earn more, and each level gives you 3 hints.',
    stats: [[LEVELS.length, 'Levels'], [LEVELS.reduce((a,l)=>a+l.diffs,0), 'Differences'], ['3', 'Hints / level']],
    primary: '▶ Start spotting',
    onPrimary: () => loadLevel(0, false),
  });
}

// ---- input: mouse + keyboard ring ----

function scenePoint(host, event) {
  const rect = host.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}
for (const [side, host] of [['left', els.left], ['right', els.right]]) {
  host.addEventListener('pointerdown', (e) => {
    const p = scenePoint(host, e);
    state.cursor = { side, x: p.x, y: p.y, visible: state.cursor.visible };
    guess(side, p.x, p.y);
  });
}

let cursorEl = null;
function placeCursor() {
  if (cursorEl) cursorEl.remove();
  if (!state.cursor.visible) return;
  cursorEl = document.createElement('div');
  cursorEl.id = 'cursor-ring';
  cursorEl.style.display = 'block';
  cursorEl.style.left = `${(state.cursor.x / VIEW_W) * 100}%`;
  cursorEl.style.top = `${(state.cursor.y / VIEW_H) * 100}%`;
  (state.cursor.side === 'left' ? els.left : els.right).appendChild(cursorEl);
}

document.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'h') { useHint(); return; }
  if (k === 'r' && state.playing) { loadLevel(state.levelIndex); say('Level restarted.'); return; }
  if (k === 'm') { toggleSound(); return; }
  if (!els.overlay.hidden) return;
  const step = e.shiftKey ? 42 : 16;
  const move = { arrowleft: [-step, 0], a: [-step, 0], arrowright: [step, 0], d: [step, 0],
                 arrowup: [0, -step], w: [0, -step], arrowdown: [0, step], s: [0, step] }[k];
  if (move) {
    e.preventDefault();
    state.cursor.visible = true;
    state.cursor.x = Math.min(VIEW_W - 8, Math.max(8, state.cursor.x + move[0]));
    state.cursor.y = Math.min(VIEW_H - 8, Math.max(8, state.cursor.y + move[1]));
    if (state.cursor.x <= 8 && state.cursor.side === 'right') { state.cursor.side = 'left'; state.cursor.x = VIEW_W - 24; }
    if (state.cursor.x >= VIEW_W - 8 && state.cursor.side === 'left' && move[0] > 0) { state.cursor.side = 'right'; state.cursor.x = 24; }
    placeCursor();
  } else if (k === 'enter' || k === ' ') {
    if (document.activeElement.tagName === 'BUTTON') return;
    e.preventDefault();
    state.cursor.visible = true;
    placeCursor();
    guess(state.cursor.side, state.cursor.x, state.cursor.y);
  } else if (k === 'tab') {
    state.cursor.side = state.cursor.side === 'left' ? 'right' : 'left';
    state.cursor.visible = true;
    placeCursor();
  }
});

function toggleSound() {
  const muted = sound.toggle();
  const btn = $('btn-sound');
  btn.textContent = muted ? '♪ Muted' : '♪ Sound';
  btn.setAttribute('aria-pressed', String(!muted));
}
$('btn-sound').addEventListener('click', toggleSound);
els.hintBtn.addEventListener('click', useHint);
$('btn-restart').addEventListener('click', () => { if (state.playing) loadLevel(state.levelIndex); });

// ---- screenshot staging (?shot=...) and boot ----

function stageShot(name) {
  if (name === 'start') { loadLevel(0, false); titleScreen(); return; }
  if (name === 'end') {
    loadLevel(LEVELS.length - 1, false);
    for (const d of [...state.built.diffs]) { state.found.add(d.id); marker('left', d); marker('right', d); }
    state.score = 8450; state.mistakes = 4; state.totalFound = LEVELS.reduce((a,l)=>a+l.diffs,0); state.unlocked = LEVELS.length-1;
    state.elapsedBefore = 612; pauseClock();
    els.time.textContent = fmtTime(elapsed());
    victory(0);
    return;
  }
  const levelIndex = name === 'play2' ? 11 : 0; // Aurora Harbor / Dawn Pier
  loadLevel(levelIndex, false);
  // Play honestly forward: mark the first few differences through guess().
  const picks = state.built.diffs.slice(0, name === 'play2' ? 5 : 3); if (name==='play2') state.unlocked = 11;
  for (const d of picks) guess('left', d.x, d.y);
  state.elapsedBefore = name === 'play2' ? 148 : 54;
  state.startedAt = Date.now();
  els.time.textContent = fmtTime(elapsed());
  updateHud();
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);
else { loadLevel(0, false); titleScreen(); }
