// main.js — Twin Postcards: a spot-the-difference game.
// Two near-identical postcard pictures sit side by side; find the seven
// differences in each of six hand-painted scenes before the clock runs out.
// Mouse: click a difference on either picture. Keyboard: arrows/WASD move
// the magnifier, Enter/Space marks, H hint, P pause, R restart, M mute.

import { Painter, PW, PH, rng } from './art.js';
import { SCENES } from './scenes.js';
import {
  startAudio, clickSound, foundSound, wrongSound, hintSound,
  winSound, loseSound, setMuted, isMuted,
} from './audio.js';

const W = 1600; // design-space width; the canvas letterboxes to fit
const H = 1000;
const PIC_W = 720;
const PIC_H = 540;
const PIC_Y = 206;
const PIC_X = [56, 824];
const SCALE = PIC_W / PW;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const p = new Painter(ctx);
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');

// ------------------------------------------------------------------ state
const save = loadSave();
const game = {
  screen: 'menu', // menu | play | paused | won | lost
  level: 0,
  found: new Set(),
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  score: 0,
  combo: 0,
  timeLeft: 0,
  elapsed: 0,
  hint: null, // {index, until}
  marks: [], // animated find rings {index, at}
  wrongAt: null, // {x, y, side, at}
  shakeUntil: 0,
  cursor: { x: PW / 2, y: PH / 2, shown: false },
  keys: new Set(),
  hover: null,
  confetti: [],
  message: '',
  messageUntil: 0,
  starsEarned: 0,
  finalBonus: 0,
  startedAt: 0,
};

function loadSave() {
  try {
    const raw = localStorage.getItem('twin-postcards');
    if (raw) {
      const data = JSON.parse(raw);
      return {
        unlocked: Math.min(Math.max(data.unlocked || 1, 1), SCENES.length),
        stars: Array.isArray(data.stars) ? data.stars : [],
        best: data.best || 0,
        muted: !!data.muted,
      };
    }
  } catch { /* private mode: play without saving */ }
  return { unlocked: 1, stars: [], best: 0, muted: false };
}

function persist() {
  try {
    localStorage.setItem('twin-postcards', JSON.stringify(save));
  } catch { /* ignore */ }
}

setMuted(save.muted);

function announce(text) {
  statusEl.textContent = text;
}

function scene() {
  return SCENES[game.level];
}

function remaining() {
  return scene().diffs.length - game.found.size;
}

// ------------------------------------------------------------------ flow
function startLevel(index) {
  game.level = index;
  game.screen = 'play';
  game.found = new Set();
  game.mistakes = 0;
  game.hintsLeft = 3;
  game.hintsUsed = 0;
  game.score = 0;
  game.combo = 0;
  game.timeLeft = scene().time;
  game.elapsed = 0;
  game.hint = null;
  game.marks = [];
  game.wrongAt = null;
  game.confetti = [];
  game.message = '';
  game.cursor = { x: PW / 2, y: PH / 2, shown: false };
  announce(`${scene().name}. Find ${scene().diffs.length} differences.`);
}

function winLevel(now) {
  game.screen = 'won';
  game.finalBonus = Math.round(game.timeLeft) * 5;
  game.score += game.finalBonus;
  const clean = game.mistakes + game.hintsUsed;
  game.starsEarned = clean === 0 ? 3 : clean <= 3 ? 2 : 1;
  save.stars[game.level] = Math.max(save.stars[game.level] || 0, game.starsEarned);
  save.unlocked = Math.max(save.unlocked, Math.min(game.level + 2, SCENES.length));
  save.best = Math.max(save.best, game.score);
  persist();
  winSound();
  spawnConfetti(now);
  announce(`Postcard complete! ${game.starsEarned} stars, score ${game.score}.`);
}

function loseLevel() {
  game.screen = 'lost';
  loseSound();
  announce(`Time is up. ${remaining()} differences were still hiding.`);
}

function spawnConfetti(now) {
  const r = rng(1234);
  const cols = ['#ef6f6c', '#ffd94d', '#56c8d8', '#f49ac1', '#95d46a', '#b388eb'];
  game.confetti = Array.from({ length: 170 }, () => ({
    x: r() * W,
    y: -30 - r() * 420,
    vx: (r() - 0.5) * 90,
    vy: 130 + r() * 190,
    size: 6 + r() * 9,
    rot: r() * Math.PI,
    vr: (r() - 0.5) * 7,
    col: cols[Math.floor(r() * cols.length)],
    born: now,
  }));
}

// Judge a mark at picture-space (x, y) made on either copy.
function mark(x, y, side, now) {
  if (game.screen !== 'play') return;
  const diffs = scene().diffs;
  let hit = -1;
  let bestDist = Infinity;
  diffs.forEach((d, i) => {
    if (game.found.has(i)) return;
    const pts = d.pts || [[d.x, d.y]];
    for (const [px, py] of pts) {
      const dist = Math.hypot(x - px, y - py);
      if (dist <= d.r && dist < bestDist) {
        bestDist = dist;
        hit = i;
      }
    }
  });
  if (hit >= 0) {
    game.found.add(hit);
    game.combo += 1;
    const gained = 100 + (game.combo - 1) * 25;
    game.score += gained;
    game.marks.push({ index: hit, at: now });
    if (game.hint && game.hint.index === hit) game.hint = null;
    foundSound(game.combo - 1);
    game.message = game.combo > 1 ? `+${gained}  combo x${game.combo}` : `+${gained}`;
    game.messageUntil = now + 1400;
    announce(`Found: ${diffs[hit].label}. ${remaining()} to go.`);
    if (remaining() === 0) winLevel(now);
  } else {
    game.mistakes += 1;
    game.combo = 0;
    game.score = Math.max(0, game.score - 50);
    game.timeLeft = Math.max(0, game.timeLeft - 5);
    game.wrongAt = { x, y, side, at: now };
    game.shakeUntil = now + 320;
    wrongSound();
    game.message = 'Not a difference  ·  −5s';
    game.messageUntil = now + 1400;
    announce(`That is the same on both postcards. ${remaining()} still to find.`);
    if (game.timeLeft <= 0) loseLevel();
  }
}

function useHint(now) {
  if (game.screen !== 'play' || game.hintsLeft <= 0) return;
  const open = scene().diffs.map((d, i) => i).filter((i) => !game.found.has(i));
  if (!open.length) return;
  const pick = open[Math.floor(Math.random() * open.length)];
  game.hintsLeft -= 1;
  game.hintsUsed += 1;
  game.combo = 0;
  game.hint = { index: pick, until: now + 2600 };
  hintSound();
  announce('A hint circle pulses on both postcards.');
}

// ------------------------------------------------------------------ draw
function drawBackground(now) {
  p.grad(0, 0, W, H, [[0, '#2c2450'], [0.55, '#3d2c5e'], [1, '#241d3d']]);
  p.scatter(99, 110, 0, 0, W, H, (x, y, r) => {
    p.alpha(0.1 + r() * 0.32);
    p.circ(x, y, 1 + r() * 2.1, '#ffe9c9');
    p.alpha(1);
  });
  p.glow(W / 2, 120, 620, 'rgba(242,166,90,.16)', 'rgba(242,166,90,0)');
  // dashed airmail border, like the edge of an envelope
  const cols = ['#e4572e', '#fdf6ec', '#4a90d9', '#fdf6ec'];
  for (let x = 0, i = 0; x < W; x += 44, i++) {
    p.save();
    p.translate(x + 22, 10);
    p.rotate(0.6);
    p.rect(-16, -7, 32, 14, cols[i % 4]);
    p.restore();
    p.save();
    p.translate(x + 22, H - 10);
    p.rotate(0.6);
    p.rect(-16, -7, 32, 14, cols[(i + 2) % 4]);
    p.restore();
  }
}

function drawButton(btn, now) {
  const hovered = game.hover === btn.id && !btn.disabled;
  const bob = hovered ? Math.sin(now / 160) * 1.6 : 0;
  p.save();
  p.translate(0, bob);
  ctx.shadowColor = 'rgba(0,0,0,.4)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  p.rr(btn.x, btn.y, btn.w, btn.h, btn.h / 2,
    btn.disabled ? 'rgba(120,110,150,.45)' : btn.primary ? '#e4572e' : '#fdf6ec');
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  if (!btn.primary && !btn.disabled) {
    p.rr(btn.x, btn.y, btn.w, btn.h, btn.h / 2, null, 'rgba(90,70,110,.35)', 2);
  }
  p.text(btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1, btn.size || 25,
    btn.disabled ? 'rgba(240,235,250,.55)' : btn.primary ? '#fff7ea' : '#43355e',
    'center', 800, 'Verdana, sans-serif');
  p.restore();
}

// Buttons for the current screen; rebuilt every frame so hover/click agree.
function buttons() {
  const list = [];
  if (game.screen === 'menu') {
    SCENES.forEach((s, i) => {
      const col = i % 3, row = Math.floor(i / 3);
      list.push({
        id: `level-${i}`, kind: 'level', index: i,
        x: 170 + col * 440, y: 330 + row * 252, w: 380, h: 218,
        disabled: i >= save.unlocked,
      });
    });
    list.push({ id: 'mute', label: isMuted() ? '♪  Sound off' : '♪  Sound on', x: 1320, y: 52, w: 210, h: 54, size: 22 });
  } else if (game.screen === 'play' || game.screen === 'paused') {
    list.push({ id: 'hint', label: `Hint  ·  ${game.hintsLeft} left`, x: 56, y: 852, w: 252, h: 62, disabled: game.hintsLeft <= 0 });
    list.push({ id: 'pause', label: game.screen === 'paused' ? 'Resume' : 'Pause', x: 332, y: 852, w: 190, h: 62 });
    list.push({ id: 'restart', label: 'Restart', x: 546, y: 852, w: 190, h: 62 });
    list.push({ id: 'menu', label: 'Postcards', x: 1088, y: 852, w: 220, h: 62 });
    list.push({ id: 'mute', label: isMuted() ? '♪  Off' : '♪  On', x: 1332, y: 852, w: 212, h: 62 });
    if (game.screen === 'paused') {
      list.push({ id: 'resume-big', label: 'Keep looking', x: 640, y: 520, w: 320, h: 70, primary: true, size: 28 });
    }
  } else if (game.screen === 'won') {
    const last = game.level >= SCENES.length - 1;
    if (!last) list.push({ id: 'next', label: 'Next postcard  →', x: 540, y: 646, w: 330, h: 72, primary: true, size: 27 });
    list.push({ id: 'replay', label: 'Play again', x: last ? 540 : 894, y: 646, w: 250, h: 72, size: 25 });
    list.push({ id: 'menu', label: 'All postcards', x: 660, y: 742, w: 280, h: 60, size: 23 });
  } else if (game.screen === 'lost') {
    list.push({ id: 'replay', label: 'Try again', x: 540, y: 620, w: 300, h: 72, primary: true, size: 27 });
    list.push({ id: 'menu', label: 'All postcards', x: 864, y: 620, w: 280, h: 72, size: 25 });
  }
  return list;
}

function drawPicture(side, now) {
  const x0 = PIC_X[side];
  const shake = now < game.shakeUntil
    ? Math.sin((game.shakeUntil - now) / 26) * 7 * ((game.shakeUntil - now) / 320)
    : 0;
  p.save();
  p.translate(shake, 0);
  // postcard frame
  ctx.shadowColor = 'rgba(0,0,0,.5)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 14;
  p.rr(x0 - 16, PIC_Y - 16, PIC_W + 32, PIC_H + 32, 20, '#fdf8ee');
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  // the scene itself, clipped to the picture
  p.save();
  ctx.beginPath();
  ctx.rect(x0, PIC_Y, PIC_W, PIC_H);
  ctx.clip();
  ctx.translate(x0, PIC_Y);
  ctx.scale(SCALE, SCALE);
  scene().draw(p, side === 1);
  ctx.restore();
  // inner keyline
  p.rr(x0, PIC_Y, PIC_W, PIC_H, 6, null, 'rgba(67,53,94,.4)', 2.4);
  // caption tag
  const tag = side === 0 ? 'ORIGINAL' : 'THE TWIN';
  p.rr(x0 + 14, PIC_Y - 34, 168, 40, 20, side === 0 ? '#4a90d9' : '#e4572e');
  p.text(tag, x0 + 98, PIC_Y - 13, 21, '#fff7ea', 'center', 800, 'Verdana, sans-serif');
  // postage stamp in the corner
  p.save();
  p.translate(x0 + PIC_W + 4, PIC_Y + PIC_H + 4);
  p.rotate(-0.09);
  p.rr(-23, -30, 46, 58, 4, '#fdf8ee', 'rgba(67,53,94,.45)', 2);
  p.rr(-17, -24, 34, 38, 3, side === 0 ? '#8fd0f2' : '#f49ac1');
  p.star(0, -5, 10, '#fff7ea');
  p.text('7¢', 0, 20, 14, '#43355e', 'center', 800, 'Verdana, sans-serif');
  p.restore();

  const toScreen = (d) => [x0 + d.x * SCALE, PIC_Y + d.y * SCALE, Math.max(d.r * SCALE, 30)];
  // found rings on both copies
  for (const i of game.found) {
    const d = scene().diffs[i];
    const [cx, cy, r] = toScreen(d);
    const markAnim = game.marks.find((m) => m.index === i);
    const age = markAnim ? now - markAnim.at : 9999;
    const pop = age < 420 ? 1 + Math.sin((age / 420) * Math.PI) * 0.45 : 1;
    ctx.shadowColor = 'rgba(0,0,0,.45)';
    ctx.shadowBlur = 8;
    p.circ(cx, cy, r * pop, null, '#ffffff', 9);
    ctx.shadowBlur = 0;
    p.circ(cx, cy, r * pop, null, '#e4572e', 5.5);
    if (age < 700) {
      // sparkle burst
      const t = age / 700;
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + 0.4;
        const dist = r + 12 + t * 46;
        p.alpha(1 - t);
        p.star(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist, 9 * (1 - t) + 3, '#ffd94d');
        p.alpha(1);
      }
    }
  }
  // hint pulse
  if (game.hint && now < game.hint.until && !game.found.has(game.hint.index)) {
    const d = scene().diffs[game.hint.index];
    const [cx, cy, r] = toScreen(d);
    const pulse = 1 + Math.sin(now / 130) * 0.16;
    p.alpha(0.35 + Math.sin(now / 130) * 0.2);
    p.circ(cx, cy, (r + 26) * pulse, 'rgba(255,217,77,.35)');
    p.alpha(1);
    p.circ(cx, cy, (r + 14) * pulse, null, '#ffd94d', 6);
  }
  // wrong-click X
  if (game.wrongAt && game.wrongAt.side === side && now - game.wrongAt.at < 650) {
    const age = now - game.wrongAt.at;
    const cx = x0 + game.wrongAt.x * SCALE;
    const cy = PIC_Y + game.wrongAt.y * SCALE;
    p.alpha(1 - age / 650);
    p.line(cx - 20, cy - 20, cx + 20, cy + 20, '#ff3b30', 9);
    p.line(cx + 20, cy - 20, cx - 20, cy + 20, '#ff3b30', 9);
    p.alpha(1);
  }
  // keyboard magnifier, mirrored on both copies
  if (game.cursor.shown && game.screen === 'play') {
    const cx = x0 + game.cursor.x * SCALE;
    const cy = PIC_Y + game.cursor.y * SCALE;
    p.circ(cx, cy, 34, 'rgba(255,255,255,.14)', '#ffffff', 4);
    p.line(cx + 24, cy + 24, cx + 46, cy + 46, '#ffffff', 9);
    p.line(cx - 13, cy, cx + 13, cy, '#ffffff', 3.4);
    p.line(cx, cy - 13, cx, cy + 13, '#ffffff', 3.4);
  }
  p.restore();
}

function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function drawPlay(now) {
  const s = scene();
  // header: level name left, big remaining counter centre, clock/score right
  p.text('TWIN POSTCARDS', 58, 58, 21, '#f2b04a', 'left', 800, 'Verdana, sans-serif');
  p.text(s.name, 56, 104, 47, '#fdf8ee', 'left', 700);
  p.text(s.sub, 58, 146, 24, 'rgba(240,232,255,.72)', 'left', 400, 'Georgia, serif');
  // the counter the whole game is about
  const left = remaining();
  ctx.shadowColor = 'rgba(0,0,0,.45)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  p.rr(592, 44, 416, 104, 52, '#fdf8ee');
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  p.circ(662, 96, 36, left === 0 ? '#57ab63' : '#e4572e');
  p.text(String(left), 662, 98, 46, '#ffffff', 'center', 900, 'Verdana, sans-serif');
  p.text(left === 1 ? 'difference left' : 'differences left', 858, 82, 29, '#43355e', 'center', 800, 'Verdana, sans-serif');
  p.text(`found ${game.found.size} of ${s.diffs.length}`, 858, 118, 22, '#8a7aa8', 'center', 700, 'Verdana, sans-serif');
  // clock + score
  const urgent = game.timeLeft <= 20 && game.screen === 'play';
  p.rr(1212, 44, 332, 104, 26, urgent ? 'rgba(228,87,46,.92)' : 'rgba(253,248,238,.13)');
  p.text(fmtTime(game.timeLeft), 1306, 88, 52, urgent ? '#ffffff' : '#fdf8ee', 'center', 900, 'Verdana, sans-serif');
  p.text('time', 1306, 126, 19, urgent ? 'rgba(255,255,255,.85)' : 'rgba(240,232,255,.65)', 'center', 700, 'Verdana, sans-serif');
  p.text(String(game.score), 1462, 88, 44, '#ffd94d', 'center', 900, 'Verdana, sans-serif');
  p.text(game.combo > 1 ? `combo x${game.combo}` : 'score', 1462, 126, 19, 'rgba(240,232,255,.65)', 'center', 700, 'Verdana, sans-serif');
  // timer bar
  const frac = Math.max(0, Math.min(1, game.timeLeft / s.time));
  p.rr(56, 168, 1488, 10, 5, 'rgba(253,248,238,.16)');
  if (frac > 0) p.rr(56, 168, 1488 * frac, 10, 5, urgent ? '#ff5a5a' : '#f2b04a');

  drawPicture(0, now);
  drawPicture(1, now);

  // progress stars + floating message
  const total = s.diffs.length;
  for (let i = 0; i < total; i++) {
    const x = W / 2 + (i - (total - 1) / 2) * 54;
    p.star(x, 806, 19, i < game.found.size ? '#ffd94d' : 'rgba(253,248,238,.22)');
  }
  if (now < game.messageUntil) {
    p.alpha(Math.min(1, (game.messageUntil - now) / 350));
    ctx.font = '800 30px Verdana, sans-serif';
    const mw = ctx.measureText(game.message).width + 52;
    p.rr(W / 2 - mw / 2, 748, mw, 48, 24, 'rgba(36,29,61,.88)');
    p.text(game.message, W / 2, 773, 30, '#ffd94d', 'center', 800, 'Verdana, sans-serif');
    p.alpha(1);
  }
  p.text('Click a difference on either postcard  ·  Arrows + Enter  ·  H hint  ·  P pause  ·  R restart  ·  M mute',
    W / 2, 952, 21, 'rgba(240,232,255,.55)', 'center', 600, 'Verdana, sans-serif');
  for (const btn of buttons()) {
    if (btn.kind !== 'level') drawButton(btn, now);
  }
}

// ------------------------------------------------------------------ menu
function drawMenu(now) {
  p.text('TWIN POSTCARDS', W / 2, 112, 92, '#fdf8ee', 'center', 700);
  p.text('Two postcards arrived in the mail. They look identical… almost.',
    W / 2, 178, 30, 'rgba(240,232,255,.85)', 'center', 400, 'Georgia, serif');
  p.text('Find the 7 differences hiding in each pair before time runs out.',
    W / 2, 220, 27, '#f2b04a', 'center', 700, 'Georgia, serif');
  // little magnifier flourish
  p.circ(258, 100, 30, 'rgba(255,255,255,.1)', '#ffd94d', 7);
  p.line(280, 122, 304, 146, '#ffd94d', 11);
  p.star(258, 100, 13, '#ffd94d');

  for (const btn of buttons()) {
    if (btn.kind === 'level') drawLevelCard(btn, now);
    else drawButton(btn, now);
  }
  const totalStars = save.stars.reduce((a, b) => a + (b || 0), 0);
  p.text(`Stars collected: ${totalStars} of ${SCENES.length * 3}    ·    Best score: ${save.best}`,
    W / 2, 880, 26, 'rgba(240,232,255,.8)', 'center', 700, 'Verdana, sans-serif');
  p.text('Mouse: click a difference on either picture   ·   Keyboard: arrows/WASD + Enter, H hint, P pause, R restart, M mute',
    W / 2, 928, 21, 'rgba(240,232,255,.55)', 'center', 600, 'Verdana, sans-serif');
}

function drawLevelCard(btn, now) {
  const s = SCENES[btn.index];
  const locked = btn.disabled;
  const hovered = game.hover === btn.id && !locked;
  p.save();
  p.translate(0, hovered ? -6 : 0);
  ctx.shadowColor = 'rgba(0,0,0,.5)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  p.rr(btn.x, btn.y, btn.w, btn.h, 18, '#fdf8ee');
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  // thumbnail: the real scene painter, shrunk
  p.save();
  ctx.beginPath();
  ctx.rect(btn.x + 12, btn.y + 12, btn.w - 24, 138);
  ctx.clip();
  ctx.translate(btn.x + 12, btn.y + 12 - 22);
  const k = (btn.w - 24) / PW;
  ctx.scale(k, k);
  s.draw(p, false);
  ctx.restore();
  p.rr(btn.x + 12, btn.y + 12, btn.w - 24, 138, 10, null, 'rgba(67,53,94,.35)', 2);
  // Title shrinks to fit the space left of the star row, so long names
  // ("2. Garden Tea Party") never run into the stars.
  const title = `${btn.index + 1}. ${s.name}`;
  const titleRoom = btn.w - 96 - 15 - 14 - 22; // star row left edge, gap, title inset
  let titleSize = 29;
  ctx.font = `700 ${titleSize}px Georgia, "Times New Roman", serif`;
  const titleWidth = ctx.measureText(title).width;
  if (titleWidth > titleRoom) titleSize = Math.max(22, Math.floor(titleSize * titleRoom / titleWidth));
  p.text(title, btn.x + 22, btn.y + 178, titleSize, '#43355e', 'left', 700);
  const stars = save.stars[btn.index] || 0;
  for (let i = 0; i < 3; i++) {
    p.star(btn.x + btn.w - 96 + i * 36, btn.y + 178, 15, i < stars ? '#f2b04a' : 'rgba(67,53,94,.18)');
  }
  p.text(locked ? 'Finish the previous postcard to open this one' : `${s.sub}  ·  ${fmtTime(s.time)}`,
    btn.x + 22, btn.y + 204, 19, '#8a7aa8', 'left', 400, 'Georgia, serif');
  if (locked) {
    p.rr(btn.x, btn.y, btn.w, btn.h, 18, 'rgba(36,29,61,.55)');
    // padlock
    p.rr(btn.x + btn.w / 2 - 26, btn.y + 74, 52, 44, 9, '#ffd94d');
    ctx.beginPath();
    ctx.arc(btn.x + btn.w / 2, btn.y + 74, 19, Math.PI, 0);
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 9;
    ctx.stroke();
    p.circ(btn.x + btn.w / 2, btn.y + 92, 7, '#43355e');
    p.rect(btn.x + btn.w / 2 - 3, btn.y + 92, 6, 13, '#43355e');
  }
  p.restore();
}

// ------------------------------------------------------------------ overlays
function drawOverlay(now) {
  if (game.screen === 'paused') {
    p.rect(0, 0, W, H, 'rgba(28,22,48,.72)');
    p.text('Paused', W / 2, 420, 84, '#fdf8ee', 'center', 700);
    p.text(`${remaining()} differences are still hiding in ${scene().name}.`,
      W / 2, 482, 29, 'rgba(240,232,255,.85)', 'center', 400, 'Georgia, serif');
    for (const btn of buttons()) {
      if (btn.id === 'resume-big') drawButton(btn, now);
    }
    return;
  }
  if (game.screen !== 'won' && game.screen !== 'lost') return;
  p.rect(0, 0, W, H, 'rgba(28,22,48,.62)');
  // confetti behind the panel
  if (game.screen === 'won') drawConfetti(now);
  ctx.shadowColor = 'rgba(0,0,0,.55)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 16;
  p.rr(430, 196, 740, 600, 30, '#fdf8ee');
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  const last = game.level >= SCENES.length - 1;
  if (game.screen === 'won') {
    p.text(last ? 'Every postcard solved!' : 'Postcard complete!', W / 2, 282, 58, '#43355e', 'center', 700);
    p.text(last
      ? 'All six pairs match. The mail has never been this tidy.'
      : `All 7 differences found in ${scene().name}.`,
      W / 2, 338, 26, '#8a7aa8', 'center', 400, 'Georgia, serif');
    for (let i = 0; i < 3; i++) {
      const x = W / 2 + (i - 1) * 104;
      const earned = i < game.starsEarned;
      const pop = SHOT ? 1 : Math.min(1, Math.max(0, (now - game.wonAt - i * 260) / 320));
      const r = 42 * (0.4 + 0.6 * pop) * (i === 1 ? 1.18 : 1);
      p.star(x, 432, r, earned ? '#f2b04a' : 'rgba(67,53,94,.16)');
      if (earned) p.star(x, 432, r * 0.55, '#ffd94d');
    }
    p.text(`Time left ${fmtTime(game.timeLeft)}  ·  bonus +${game.finalBonus}`, W / 2, 522, 27, '#43355e', 'center', 700, 'Verdana, sans-serif');
    p.text(`Mistakes ${game.mistakes}  ·  Hints used ${game.hintsUsed}  ·  Score ${game.score}`,
      W / 2, 566, 27, '#43355e', 'center', 700, 'Verdana, sans-serif');
  } else {
    p.text('Time is up!', W / 2, 300, 64, '#43355e', 'center', 700);
    p.text(`${remaining()} of the 7 differences in ${scene().name} stayed hidden.`,
      W / 2, 364, 28, '#8a7aa8', 'center', 400, 'Georgia, serif');
    // reveal the ones that got away, as a friendly list
    const missed = scene().diffs.filter((d, i) => !game.found.has(i)).map((d) => d.label);
    p.text('Still hiding:', W / 2, 430, 25, '#e4572e', 'center', 800, 'Verdana, sans-serif');
    missed.slice(0, 5).forEach((label, i) => {
      p.text(`•  ${label}`, W / 2, 472 + i * 36, 26, '#43355e', 'center', 400, 'Georgia, serif');
    });
    p.text(`Score ${game.score}`, W / 2, 472 + Math.min(missed.length, 5) * 36 + 8, 27, '#43355e', 'center', 700, 'Verdana, sans-serif');
  }
  for (const btn of buttons()) drawButton(btn, now);
}

function drawConfetti(now) {
  for (const c of game.confetti) {
    const t = (now - c.born) / 1000;
    const x = c.x + c.vx * t + Math.sin(t * 3 + c.rot) * 26;
    const y = c.y + c.vy * t;
    if (y > H + 40) continue;
    p.save();
    p.translate(x, y);
    p.rotate(c.rot + c.vr * t);
    p.rect(-c.size / 2, -c.size / 4, c.size, c.size / 2, c.col);
    p.restore();
  }
}

// ------------------------------------------------------------------ input
function toDesign(event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / W, rect.height / H);
  const ox = (rect.width - W * scale) / 2;
  const oy = (rect.height - H * scale) / 2;
  return {
    x: (event.clientX - rect.left - ox) / scale,
    y: (event.clientY - rect.top - oy) / scale,
  };
}

function activate(btn, now) {
  startAudio();
  if (btn.id.startsWith('level-')) {
    clickSound();
    startLevel(btn.index);
  } else if (btn.id === 'hint') {
    useHint(now);
  } else if (btn.id === 'pause') {
    clickSound();
    game.screen = game.screen === 'paused' ? 'play' : 'paused';
  } else if (btn.id === 'resume-big') {
    clickSound();
    game.screen = 'play';
  } else if (btn.id === 'restart' || btn.id === 'replay') {
    clickSound();
    startLevel(game.level);
  } else if (btn.id === 'next') {
    clickSound();
    startLevel(Math.min(game.level + 1, SCENES.length - 1));
  } else if (btn.id === 'menu') {
    clickSound();
    game.screen = 'menu';
  } else if (btn.id === 'mute') {
    save.muted = !save.muted;
    setMuted(save.muted);
    persist();
    if (!save.muted) clickSound();
  }
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = toDesign(event);
  const btn = buttons().find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
  game.hover = btn ? btn.id : null;
  canvas.style.cursor = btn && !btn.disabled ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  const now = performance.now();
  const { x, y } = toDesign(event);
  const btn = buttons().find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
  if (btn) {
    if (!btn.disabled) activate(btn, now);
    return;
  }
  if (game.screen !== 'play') return;
  startAudio();
  for (let side = 0; side < 2; side++) {
    const px = (x - PIC_X[side]) / SCALE;
    const py = (y - PIC_Y) / SCALE;
    if (px >= 0 && px <= PW && py >= 0 && py <= PH) {
      game.cursor.x = px;
      game.cursor.y = py;
      mark(px, py, side, now);
      return;
    }
  }
});

window.addEventListener('keydown', (event) => {
  const now = performance.now();
  const key = event.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
  startAudio();
  if (key === 'm') {
    save.muted = !save.muted;
    setMuted(save.muted);
    persist();
    return;
  }
  if (game.screen === 'menu') {
    const n = Number.parseInt(key, 10);
    if (n >= 1 && n <= SCENES.length && n <= save.unlocked) startLevel(n - 1);
    return;
  }
  if (key === 'escape') {
    game.screen = game.screen === 'paused' ? 'play' : 'menu';
    return;
  }
  if (key === 'p') {
    if (game.screen === 'play' || game.screen === 'paused') {
      game.screen = game.screen === 'paused' ? 'play' : 'paused';
    }
    return;
  }
  if (key === 'r' && game.screen !== 'menu') {
    startLevel(game.level);
    return;
  }
  if (game.screen === 'won' && (key === 'enter' || key === ' ')) {
    if (game.level < SCENES.length - 1) startLevel(game.level + 1);
    else game.screen = 'menu';
    return;
  }
  if (game.screen === 'lost' && (key === 'enter' || key === ' ')) {
    startLevel(game.level);
    return;
  }
  if (game.screen !== 'play') return;
  if (key === 'h') { useHint(now); return; }
  if (key === 'enter' || key === ' ') {
    // First press only reveals the magnifier; marking starts after that.
    if (!game.cursor.shown) {
      game.cursor.shown = true;
      return;
    }
    mark(game.cursor.x, game.cursor.y, 0, now);
    return;
  }
  game.keys.add(key);
  if (key.startsWith('arrow') || 'wasd'.includes(key)) game.cursor.shown = true;
});

window.addEventListener('keyup', (event) => {
  game.keys.delete(event.key.toLowerCase());
});

// ------------------------------------------------------------------ loop
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const drawNow = SHOT ? 100000 : now;

  if (!SHOT && game.screen === 'play') {
    game.timeLeft -= dt;
    game.elapsed += dt;
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      loseLevel();
    }
    // keyboard magnifier movement
    const speed = 340 * dt;
    if (game.keys.has('arrowleft') || game.keys.has('a')) game.cursor.x -= speed;
    if (game.keys.has('arrowright') || game.keys.has('d')) game.cursor.x += speed;
    if (game.keys.has('arrowup') || game.keys.has('w')) game.cursor.y -= speed;
    if (game.keys.has('arrowdown') || game.keys.has('s')) game.cursor.y += speed;
    game.cursor.x = Math.max(0, Math.min(PW, game.cursor.x));
    game.cursor.y = Math.max(0, Math.min(PH, game.cursor.y));
  }

  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#241d3d';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.translate((canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  ctx.scale(scale, scale);

  drawBackground(drawNow);
  if (game.screen === 'menu') {
    drawMenu(drawNow);
  } else {
    drawPlay(drawNow);
    drawOverlay(drawNow);
  }
  requestAnimationFrame(frame);
}

// ------------------------------------------------------------------ shots
// Deterministic scenes for the entry screenshots (?shot=cover|play|menu|win),
// the same trick the starter uses: a real render of the game's own code,
// frozen mid-moment so the cover shows rings, unfound differences and the
// remaining counter.
function setupShot() {
  if (!SHOT) return;
  const now = 100000;
  if (SHOT === 'menu') {
    save.unlocked = 4;
    save.stars = [3, 2, 3, 0, 0, 0];
    save.best = 1480;
    game.screen = 'menu';
    game.hover = 'level-3';
  } else if (SHOT === 'play') {
    startLevel(5); // The Aquarium
    game.found = new Set([0, 3]);
    game.marks = [{ index: 0, at: now - 3000 }, { index: 3, at: now - 3000 }];
    game.score = 225;
    game.combo = 2;
    game.timeLeft = 124;
    game.hintsLeft = 2;
    game.hint = { index: 2, until: now + 60000 };
    game.message = '+125  combo x2';
    game.messageUntil = now + 60000;
  } else if (SHOT === 'win') {
    startLevel(1); // Garden Tea Party, just completed
    game.found = new Set([0, 1, 2, 3, 4, 5, 6]);
    game.marks = [...game.found].map((index) => ({ index, at: now - 3000 }));
    game.mistakes = 1;
    game.hintsUsed = 0;
    game.timeLeft = 68;
    game.score = 850;
    game.wonAt = now - 3000;
    winLevel(now - 2600);
    game.score = 1190;
    game.finalBonus = 340;
  } else {
    // cover: Harbor at Dusk, three found, four still hiding
    startLevel(0);
    game.found = new Set([0, 2, 3]);
    game.marks = [...game.found].map((index) => ({ index, at: now - 3000 }));
    game.score = 425;
    game.combo = 3;
    game.timeLeft = 107;
    game.message = '+150  combo x3';
    game.messageUntil = now + 60000;
  }
}

game.wonAt = 0;
const baseWin = winLevel;
winLevel = function (now) {
  game.wonAt = now;
  baseWin(now);
};
setupShot();
requestAnimationFrame(frame);
