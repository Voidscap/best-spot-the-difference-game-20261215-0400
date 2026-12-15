// scenes.js — the six postcard pictures of Twin Postcards.
// Each scene is one painter function draw(p, alt): alt=false paints the
// original postcard, alt=true paints its twin with exactly seven details
// changed. The diffs list records where each change lives (picture-space
// centre + click radius) so the game can judge clicks on either copy.

import { rng } from './art.js';

// ---------------------------------------------------------------- Harbor
function drawHarbor(p, alt) {
  p.grad(0, 0, 640, 300, [[0, '#3b4a8f'], [0.45, '#b45a7d'], [0.8, '#f2996b'], [1, '#ffc98a']]);
  // sun (difference: size)
  const sunR = alt ? 24 : 36;
  p.glow(320, 252, 120, 'rgba(255,190,110,.75)', 'rgba(255,190,110,0)');
  p.circ(320, 252, sunR, '#ffe3a3');
  p.circ(320, 252, sunR * 0.82, '#fff3cf');
  // clouds
  p.cloud(110, 70, 0.9, 'rgba(255,214,196,.85)');
  p.cloud(470, 52, 0.75, 'rgba(255,205,190,.8)');
  p.cloud(250, 118, 0.6, 'rgba(255,190,175,.65)');
  p.cloud(580, 120, 0.55, 'rgba(255,200,180,.6)');
  // birds (difference: one bird missing from the flock)
  p.bird(120, 96, 1, '#3a3560'); p.bird(162, 78, 0.85, '#3a3560');
  p.bird(205, 100, 0.95, '#3a3560'); p.bird(88, 128, 0.75, '#3a3560');
  if (!alt) p.bird(152, 122, 0.8, '#3a3560');
  p.bird(420, 92, 0.8, '#463d68'); p.bird(458, 112, 0.7, '#463d68');
  // distant headland + shore houses (left)
  p.poly([0, 300, 0, 238, 70, 222, 150, 248, 205, 300], '#5b4a72');
  const house = (x, y, w, h, wall, roof) => {
    p.rect(x, y, w, h, wall);
    p.poly([x - 4, y, x + w / 2, y - h * 0.55, x + w + 4, y], roof);
    p.rect(x + w * 0.18, y + h * 0.3, w * 0.24, h * 0.3, '#ffd98a');
    p.rect(x + w * 0.58, y + h * 0.3, w * 0.24, h * 0.3, '#ffe9b0');
    p.rect(x + w * 0.4, y + h * 0.62, w * 0.2, h * 0.38, '#4a3550');
  };
  house(18, 252, 44, 40, '#e8b4a0', '#8c4a5a');
  house(70, 240, 52, 52, '#f2d3a7', '#7a4a63');
  house(130, 258, 40, 34, '#d9a7c0', '#6b4470');
  // sea
  p.grad(0, 292, 640, 188, [[0, '#e8876b'], [0.25, '#7a6aa8'], [1, '#2e3a6e']]);
  // sun path sparkles on the water
  p.scatter(41, 46, 262, 300, 116, 150, (x, y, r) => {
    p.alpha(0.35 + r() * 0.5);
    p.rr(x, y, 10 + r() * 22, 3, 1.5, '#ffd9a0');
    p.alpha(1);
  });
  p.scatter(42, 60, 10, 305, 620, 160, (x, y, r) => {
    p.alpha(0.18 + r() * 0.3);
    p.rr(x, y, 8 + r() * 18, 2.6, 1.3, '#cfd8ff');
    p.alpha(1);
  });
  // lighthouse on rocks (right) (difference: stripe colour)
  p.poly([478, 480, 500, 356, 548, 330, 600, 352, 640, 392, 640, 480], '#4a4066');
  p.poly([505, 480, 528, 392, 566, 372, 606, 398, 640, 430, 640, 480], '#5d5178');
  const stripe = alt ? '#2a9d8f' : '#e4572e';
  p.poly([532, 336, 574, 336, 568, 210, 538, 210], '#fdf6ec');
  p.poly([536, 292, 570, 292, 568, 252, 538, 252], stripe);
  p.poly([538, 228, 568, 228, 568, 210, 538, 210], stripe);
  p.rect(530, 196, 46, 10, '#3a3560');
  p.rect(540, 168, 26, 28, '#ffd94d');
  p.rect(540, 168, 26, 28, null, '#3a3560', 3);
  p.line(553, 168, 553, 196, '#3a3560', 3);
  p.poly([534, 168, 553, 146, 572, 168], '#3a3560');
  p.glow(553, 182, 66, 'rgba(255,217,77,.5)', 'rgba(255,217,77,0)');
  p.rr(546, 306, 14, 24, 6, '#3a3560');
  // big sailboat centre (difference: sail number)
  const boat = (x, y, s, hull, sail, num) => {
    p.poly([x - 46 * s, y, x + 46 * s, y, x + 32 * s, y + 20 * s, x - 32 * s, y + 20 * s], hull);
    p.rect(x - 46 * s, y - 5 * s, 92 * s, 6 * s, '#fdf6ec');
    p.line(x, y - 4 * s, x, y - 104 * s, '#5b4030', 4 * s);
    p.poly([x + 4 * s, y - 100 * s, x + 4 * s, y - 10 * s, x + 44 * s, y - 10 * s], sail);
    p.poly([x - 4 * s, y - 92 * s, x - 4 * s, y - 10 * s, x - 36 * s, y - 10 * s], '#fdf6ec');
    p.poly([x, y - 104 * s, x + 22 * s, y - 97 * s, x, y - 90 * s], '#e4572e');
    if (num) p.text(num, x + 17 * s, y - 42 * s, 30 * s, '#b4452f');
    p.ell(x, y + 30 * s, 40 * s, 5 * s, 'rgba(255,255,255,.25)');
  };
  boat(300, 356, 1, '#8c4a3a', '#fff1d6', alt ? '9' : '7');
  // small boat (difference: it has drifted sideways)
  boat(alt ? 452 : 408, 404, 0.55, '#2a6f77', '#ffe9b0', null);
  // buoy + lighthouse reflection
  p.poly([372, 448, 388, 420, 404, 448], '#e4572e');
  p.rect(380, 432, 16, 7, '#fdf6ec');
  p.circ(388, 414, 6, '#ffd94d');
  p.ell(388, 456, 30, 5, 'rgba(255,255,255,.22)');
  p.scatter(44, 16, 516, 372, 74, 96, (x, y, r) => {
    p.alpha(0.2 + r() * 0.4);
    p.rr(x, y, 12 + r() * 20, 3, 1.5, '#ffd98a');
    p.alpha(1);
  });
  // pier foreground (left)
  p.poly([0, 480, 0, 414, 252, 414, 286, 480], '#6b4a3a');
  p.scatter(43, 7, 6, 424, 240, 46, (x, y) => p.line(x, y, x + 26, y + 4, 'rgba(40,24,16,.35)', 3));
  for (const x of [26, 110, 196, 258]) p.rect(x, 414, 10, 66, '#54382a');
  // pier lamp (difference: lit vs dark)
  p.line(96, 414, 96, 344, '#2f2a44', 6);
  p.curve(96, 344, 96, 330, 112, 330, '#2f2a44', 5);
  if (!alt) p.glow(116, 344, 44, 'rgba(255,214,120,.8)', 'rgba(255,214,120,0)');
  p.circ(116, 344, 11, alt ? '#8d93a8' : '#ffe6a3', '#2f2a44', 3);
  // crates and barrels (difference: one barrel missing)
  p.rr(140, 378, 40, 36, 3, '#a9713f', '#7a4f28', 2);
  p.line(140, 378, 180, 414, '#7a4f28', 2); p.line(180, 378, 140, 414, '#7a4f28', 2);
  p.rr(150, 348, 32, 30, 3, '#bd8349', '#7a4f28', 2);
  const barrel = (x, y) => {
    p.rr(x, y, 30, 40, 9, '#b07a4a', '#6b4423', 2);
    p.line(x + 2, y + 11, x + 28, y + 11, '#5f3d22', 3);
    p.line(x + 2, y + 29, x + 28, y + 29, '#5f3d22', 3);
  };
  barrel(196, 374);
  if (!alt) barrel(230, 374);
  // coiled rope + gull on a post
  p.circ(52, 438, 17, null, '#c9a86a', 5);
  p.circ(52, 438, 9, null, '#b8935a', 4);
  p.rect(24, 372, 9, 44, '#54382a');
  p.ell(28, 364, 15, 9, '#fdf6ec');
  p.circ(41, 357, 7, '#fdf6ec');
  p.poly([47, 357, 58, 360, 47, 362], '#f2994a');
  p.circ(42, 356, 1.8, '#333');
  p.poly([14, 362, 2, 356, 15, 370], '#d9dee8');
}

// ---------------------------------------------------------------- Garden
function drawGarden(p, alt) {
  p.grad(0, 0, 640, 330, [[0, '#8fd0f2'], [0.7, '#cdeffd'], [1, '#eafbe7']]);
  p.glow(84, 74, 92, 'rgba(255,236,160,.85)', 'rgba(255,236,160,0)');
  p.circ(84, 74, 34, '#ffdf6b');
  p.circ(84, 74, 27, '#ffeeb0');
  p.cloud(250, 64, 0.85); p.cloud(500, 88, 1); p.cloud(392, 130, 0.6, 'rgba(255,255,255,.8)');
  p.bird(560, 52, 0.8, '#4a6a8a'); p.bird(596, 74, 0.65, '#4a6a8a');
  // hedge + lawn
  p.grad(0, 300, 640, 180, [[0, '#7cc46a'], [1, '#4d9a52']]);
  for (let x = -10; x < 660; x += 46) p.circ(x, 306, 34, x % 92 === 0 ? '#3f8a4c' : '#4da35e');
  p.rect(0, 306, 640, 26, '#4da35e');
  // picket fence peeking over the hedge
  for (let x = 8; x < 640; x += 34) {
    p.poly([x, 296, x + 7, 284, x + 14, 296, x + 14, 312, x, 312], '#fdf6ec');
  }
  // trees
  p.tree(56, 330, 1.05, '#4da35e', '#3a7d49', '#e4572e');
  p.tree(596, 336, 0.95, '#57ab63', '#41854e', '#f2b04a');
  // bunting between the trees
  p.bunting(96, 210, 556, 216, 66, ['#ef6f6c', '#ffd94d', '#56c8d8', '#f49ac1', '#95d46a'], 11, 24);
  // balloons tied to a chair (difference: one balloon missing)
  const balloon = (x, y, col) => {
    p.curve(150, 372, x + 8, y + 70, x, y + 34, 'rgba(90,70,60,.6)', 1.6);
    p.ell(x, y, 24, 30, col);
    p.ell(x - 8, y - 11, 7, 11, 'rgba(255,255,255,.55)', -0.4);
    p.poly([x - 4, y + 30, x + 4, y + 30, x, y + 38], col);
  };
  balloon(96, 196, '#ef6f6c');
  balloon(140, 168, '#56c8d8');
  balloon(182, 198, '#ffd94d');
  if (!alt) balloon(118, 238, '#b388eb');
  // parasol over the table (difference: stripes vs polka dots)
  p.line(330, 392, 330, 196, '#8a5a34', 6);
  p.save();
  p.c.beginPath();
  p.c.moveTo(196, 216);
  p.c.quadraticCurveTo(330, 116, 464, 216);
  p.c.quadraticCurveTo(430, 196, 397, 216);
  p.c.quadraticCurveTo(363, 196, 330, 216);
  p.c.quadraticCurveTo(297, 196, 263, 216);
  p.c.quadraticCurveTo(230, 196, 196, 216);
  p.c.closePath();
  p.c.clip();
  if (alt) {
    p.rect(190, 110, 280, 116, '#f49ac1');
    p.scatter(7, 26, 205, 128, 250, 84, (x, y) => p.circ(x, y, 8, '#fff0f6'));
  } else {
    for (let i = 0; i < 8; i++) p.rect(190 + i * 35, 110, 35, 116, i % 2 ? '#fdf6ec' : '#ef6f6c');
  }
  p.restore();
  p.circ(330, 148, 7, '#e4572e');
  // table with cloth
  p.poly([212, 340, 448, 340, 428, 428, 232, 428], '#fdf6ec');
  p.poly([212, 340, 448, 340, 444, 362, 216, 362], '#f49ac1');
  p.scatter(8, 12, 232, 372, 196, 44, (x, y) => p.circ(x, y, 4, '#f7c8d8'));
  p.rect(246, 428, 10, 26, '#8a5a34'); p.rect(404, 428, 10, 26, '#8a5a34');
  // teapot (difference: colour)
  const pot = alt ? '#4a90d9' : '#ef6f9c';
  p.ell(272, 318, 30, 22, pot);
  p.poly([246, 312, 224, 300, 244, 326], pot);
  p.curve(300, 306, 322, 312, 302, 330, pot, 7);
  p.circ(272, 296, 8, pot);
  p.circ(272, 289, 5, '#ffd94d');
  p.ell(262, 312, 9, 13, 'rgba(255,255,255,.5)', -0.4);
  // cups + saucers
  const cup = (x, col) => {
    p.ell(x, 340, 17, 4.5, '#e8e2d4');
    p.poly([x - 12, 322, x + 12, 322, x + 9, 338, x - 9, 338], col);
    p.curve(x + 12, 326, x + 21, 328, x + 11, 334, col, 3.4);
    p.curve(x - 4, 316, x - 7, 308, x - 3, 301, 'rgba(255,255,255,.75)', 2.4);
    p.curve(x + 4, 316, x + 1, 308, x + 5, 301, 'rgba(255,255,255,.75)', 2.4);
  };
  cup(322, '#56c8d8'); cup(418, '#ffd94d');
  // cake stand (difference: cherry on top missing)
  p.line(378, 340, 378, 322, '#b8c4cc', 5);
  p.ell(378, 342, 26, 5, '#dfe7ec');
  p.rr(348, 296, 60, 24, 5, '#fff3e0');
  p.rr(348, 296, 60, 9, 4, '#f49ac1');
  p.rr(356, 276, 44, 21, 5, '#fff3e0');
  p.rr(356, 276, 44, 8, 4, '#ef6f9c');
  if (!alt) {
    p.curve(378, 262, 386, 252, 394, 252, '#3e8e4f', 2.4);
    p.circ(378, 268, 8, '#d92b4f');
    p.circ(375, 265, 2.6, 'rgba(255,255,255,.8)');
  }
  // chairs
  const chair = (x, flip) => {
    p.save(); p.translate(x, 0); p.scale(flip, 1);
    p.rr(-26, 330, 12, 66, 5, '#a9713f');
    p.rr(-26, 330, 52, 12, 5, '#bd8349');
    p.rr(-24, 352, 44, 10, 4, '#a9713f');
    p.rect(-22, 396, 9, 44, '#8a5a34'); p.rect(12, 396, 9, 44, '#8a5a34');
    p.restore();
  };
  chair(196, 1); chair(472, -1);
  // watering can (difference: moved)
  const canX = alt ? 176 : 128;
  p.rr(canX, 414, 44, 34, 7, '#56a8a0');
  p.poly([canX + 2, 424, canX - 26, 404, canX - 18, 398, canX + 6, 416], '#56a8a0');
  p.circ(canX - 21, 401, 8, '#478a83');
  p.curve(canX + 44, 420, canX + 62, 428, canX + 44, 442, '#478a83', 6);
  p.curve(canX + 8, 414, canX + 22, 396, canX + 38, 414, '#478a83', 5);
  // sunflowers right (difference: one head bigger)
  const sunflower = (x, y, r) => {
    p.line(x, 452, x, y + r * 0.6, '#3e8e4f', 5);
    p.ell(x - 14, y + 52, 15, 6, '#4da35e', -0.5);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      p.ell(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.52, r * 0.26, '#ffc53d', a);
    }
    p.circ(x, y, r * 0.62, '#7a4a21');
    p.scatter(Math.round(x), 14, x - r * 0.4, y - r * 0.4, r * 0.8, r * 0.8,
      (sx, sy) => p.circ(sx, sy, 2, '#5f3a18'));
  };
  sunflower(548, 356, 21);
  sunflower(596, 318, alt ? 34 : 24);
  // cat on the lawn (difference: cat absent)
  if (!alt) p.cat(508, 448, 1.05, '#8d93a8', -1);
  // flower beds + lawn detail
  const petals = ['#ef6f6c', '#f49ac1', '#ffd94d', '#b388eb', '#ffffff'];
  p.scatter(9, 26, 16, 420, 600, 48, (x, y, r) => p.flower(x, y, 0.8 + r() * 0.5, petals[Math.floor(r() * 5)]));
  p.scatter(10, 22, 10, 356, 620, 110, (x, y, r) => p.tuft(x, y, 0.8 + r() * 0.6));
  // butterfly
  p.ell(452, 262, 12, 8, '#b388eb', -0.6);
  p.ell(474, 262, 12, 8, '#b388eb', 0.6);
  p.ell(458, 276, 9, 6, '#9a6fd6', 0.5);
  p.ell(468, 276, 9, 6, '#9a6fd6', -0.5);
  p.line(463, 254, 463, 280, '#4a3560', 3.4);
}

// ---------------------------------------------------------------- Kitchen
function drawKitchen(p, alt) {
  p.grad(0, 0, 640, 480, [[0, '#f7e3c3'], [1, '#eed3ae']]);
  // wallpaper dots + floor
  p.scatter(21, 70, 12, 12, 616, 330, (x, y) => p.circ(x, y, 3, 'rgba(196,140,90,.28)'));
  p.grad(0, 392, 640, 88, [[0, '#b07a4a'], [1, '#8a5a34']]);
  for (let x = 0; x < 640; x += 80) p.line(x, 392, x - 26, 480, 'rgba(90,55,30,.45)', 3);
  p.line(0, 392, 640, 392, '#7a4f28', 4);
  // window with curtains (difference: curtain pattern)
  p.rr(238, 44, 176, 176, 8, '#a8dcf0', '#8a5a34', 8);
  p.grad(246, 52, 160, 160, [[0, '#bfe9f7'], [1, '#eafbe7']]);
  p.circ(368, 92, 22, '#ffdf6b');
  p.cloud(292, 96, 0.55); p.cloud(352, 140, 0.42, 'rgba(255,255,255,.85)');
  p.poly([246, 212, 300, 160, 348, 196, 390, 162, 406, 212], '#7cc46a');
  p.tree(284, 214, 0.36, '#4da35e', '#3a7d49', '#e4572e');
  p.line(326, 44, 326, 220, '#8a5a34', 6);
  p.line(238, 132, 414, 132, '#8a5a34', 6);
  const curtain = (x, flip) => {
    p.save();
    p.c.beginPath();
    p.c.moveTo(x, 40);
    p.c.quadraticCurveTo(x + flip * 52, 90, x + flip * 40, 150);
    p.c.quadraticCurveTo(x + flip * 34, 196, x + flip * 44, 228);
    p.c.lineTo(x, 228);
    p.c.closePath();
    p.c.clip();
    p.rect(Math.min(x, x + flip * 56), 36, 60, 196, '#ef6f6c');
    if (alt) {
      for (let i = 0; i < 5; i++) p.rect(Math.min(x, x + flip * 56) + i * 13, 36, 6, 196, '#fdf6ec');
    } else {
      p.scatter(22 + x, 16, Math.min(x, x + flip * 50) + 4, 48, 44, 172,
        (dx, dy) => p.circ(dx, dy, 4.4, '#fff0f0'));
    }
    p.restore();
  };
  curtain(232, 1); curtain(420, -1);
  p.line(222, 38, 430, 38, '#8a5a34', 6);
  p.circ(220, 38, 7, '#a9713f'); p.circ(432, 38, 7, '#a9713f');
  // herb pots on the sill
  for (const x of [272, 326, 380]) {
    p.poly([x - 15, 220, x + 15, 220, x + 11, 244, x - 11, 244], '#c96f4a');
    p.scatter(x, 7, x - 12, 196, 24, 22, (lx, ly, r) =>
      p.ell(lx, ly, 8, 4, r() > 0.5 ? '#4da35e' : '#3e8e4f', r() * 2 - 1));
  }
  // shelves with jars (difference: one jar missing)
  const jar = (x, y, col, lid) => {
    p.rr(x, y, 34, 44, 7, col);
    p.rect(x + 3, y - 8, 28, 9, lid);
    p.rr(x + 6, y + 14, 22, 16, 3, 'rgba(255,255,255,.75)');
  };
  p.rect(34, 150, 178, 10, '#8a5a34');
  jar(46, 104, '#f2b04a', '#c96f4a');
  jar(92, 104, '#e4572e', '#8a5a34');
  jar(138, 104, '#95d46a', '#c96f4a');
  if (!alt) jar(180, 104, '#b388eb', '#8a5a34');
  p.rect(34, 226, 178, 10, '#8a5a34');
  // plates + mugs on lower shelf
  for (let i = 0; i < 3; i++) {
    p.circ(62 + i * 8, 196, 24, '#fdf6ec', '#d9c8ae', 2);
    p.circ(62 + i * 8, 196, 15, null, '#f49ac1', 3);
  }
  const mug = (x, col) => {
    p.rr(x, 192, 26, 32, 4, col);
    p.curve(x + 26, 200, x + 38, 206, x + 26, 216, col, 4.4);
  };
  mug(128, '#56c8d8'); mug(168, '#ffd94d');
  // fridge with magnets (difference: magnet word)
  p.rr(36, 262, 112, 196, 10, '#bfe3ea', '#8fb8c4', 3);
  p.line(36, 330, 148, 330, '#8fb8c4', 3);
  p.rr(132, 282, 7, 34, 3, '#7aa5b2');
  p.rr(132, 346, 7, 44, 3, '#7aa5b2');
  p.rr(54, 282, 52, 62, 3, '#fdf6ec', '#d9c8ae', 2);
  p.circ(80, 302, 11, '#ffd94d');
  p.scatter(23, 6, 60, 318, 40, 20, (x, y) => p.line(x, y, x + 9, y, '#b8a888', 2.4));
  const word = alt ? 'TEA' : 'EAT';
  const mcols = ['#e4572e', '#2a9d8f', '#f2b04a'];
  for (let i = 0; i < 3; i++) {
    p.circ(58 + i * 30, 372, 13, mcols[i]);
    p.text(word[i], 58 + i * 30, 373, 16, '#ffffff', 'center', 800, 'Verdana, sans-serif');
  }
  p.star(118, 410, 12, '#ef6f6c');
  p.circ(66, 416, 9, '#56c8d8');
  // wall clock (difference: time shown)
  p.circ(532, 104, 46, '#fdf6ec', '#8a5a34', 7);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    p.circ(532 + Math.sin(a) * 36, 104 - Math.cos(a) * 36, i % 3 === 0 ? 3.4 : 2, '#8a5a34');
  }
  const hourA = alt ? (7.2 / 12) * Math.PI * 2 : (4.15 / 12) * Math.PI * 2;
  const minA = alt ? (12 / 60) * Math.PI * 2 : (9 / 60) * Math.PI * 2;
  p.line(532, 104, 532 + Math.sin(hourA) * 22, 104 - Math.cos(hourA) * 22, '#4a3550', 6);
  p.line(532, 104, 532 + Math.sin(minA) * 33, 104 - Math.cos(minA) * 33, '#4a3550', 4);
  p.circ(532, 104, 4.5, '#e4572e');
  // hanging pans (difference: one pan missing)
  p.line(452, 168, 612, 168, '#8a5a34', 5);
  const pan = (x, r, col) => {
    p.line(x, 168, x, 186, '#6b7280', 4);
    p.circ(x, 186 + r, r, col, '#5b6470', 3);
    p.circ(x, 186 + r, r * 0.68, 'rgba(255,255,255,.22)');
  };
  pan(478, 24, '#9aa5b1');
  if (!alt) pan(532, 20, '#c96f4a');
  pan(584, 27, '#7d8894');
  // stove + kettle (difference: kettle colour)
  p.rr(448, 312, 164, 146, 8, '#fdf6ec', '#cbb894', 3);
  p.rect(448, 312, 164, 34, '#4a4a55');
  for (const [x, y, r] of [[486, 329, 15], [540, 329, 12], [584, 329, 15]]) {
    p.circ(x, y, r, '#2f2f38'); p.circ(x, y, r * 0.55, '#55555f');
  }
  p.rr(470, 366, 120, 70, 8, '#3a3a44');
  p.rr(480, 376, 100, 42, 6, '#f2994a');
  p.ell(530, 397, 34, 13, '#ffd98a');
  for (let i = 0; i < 4; i++) p.circ(478 + i * 34, 356, 8, '#e4572e', '#b4452f', 2);
  const kettle = alt ? '#2a9d8f' : '#e4572e';
  p.poly([560, 312, 566, 272, 598, 272, 604, 312], kettle);
  p.poly([564, 288, 540, 268, 552, 262, 570, 280], kettle);
  p.curve(570, 272, 582, 248, 596, 272, '#4a4a55', 5);
  p.circ(582, 268, 6, '#4a4a55');
  p.curve(574, 252, 570, 240, 576, 230, 'rgba(255,255,255,.8)', 3);
  p.curve(548, 256, 544, 246, 550, 238, 'rgba(255,255,255,.8)', 3);
  // saucepan with lid on the other burner
  p.rr(462, 282, 52, 30, 6, '#56a8a0');
  p.ell(488, 282, 27, 7, '#478a83');
  p.circ(488, 274, 5, '#2f2f38');
  p.line(514, 292, 540, 288, '#2f2f38', 5);
  // table + fruit bowl (difference: banana missing)
  p.ell(322, 452, 128, 20, '#c96f6f');
  p.ell(322, 452, 96, 14, '#e08a8a');
  p.rr(196, 356, 252, 18, 7, '#a9713f');
  p.rect(216, 374, 13, 74, '#8a5a34'); p.rect(416, 374, 13, 74, '#8a5a34');
  p.poly([196, 356, 448, 356, 436, 386, 208, 386], '#f7ead2');
  p.scatter(24, 10, 222, 362, 200, 18, (x, y) => p.circ(x, y, 3.4, '#e8b4a0'));
  p.ell(322, 352, 58, 15, '#4a90d9');
  p.poly([266, 344, 378, 344, 356, 360, 288, 360], '#6aa8e0');
  p.circ(292, 330, 17, '#e4572e'); p.circ(322, 322, 18, '#f2994a'); p.circ(352, 330, 17, '#95d46a');
  p.circ(307, 314, 15, '#d92b4f'); p.circ(338, 314, 15, '#ffd94d');
  for (const [x, y] of [[292, 314], [322, 305], [352, 314], [307, 300], [338, 300]]) {
    p.line(x, y, x + 3, y - 7, '#5f3a18', 2.6);
    p.ell(x + 9, y - 6, 7, 3.6, '#4da35e', -0.5);
  }
  if (!alt) {
    p.curve(282, 344, 322, 372, 366, 340, '#ffd94d', 11);
    p.curve(282, 344, 322, 372, 366, 340, '#f2b04a', 3);
  }
  // bread + jam on the table
  p.ell(238, 340, 30, 17, '#d99a55');
  for (const dx of [-14, 0, 14]) p.line(238 + dx - 5, 330, 238 + dx + 5, 338, '#b87a3e', 3);
  p.rr(398, 318, 26, 34, 5, '#d92b4f');
  p.rect(401, 310, 20, 9, '#f49ac1');
  // cat asleep on the rug
  p.ell(468, 454, 40, 17, '#f2a65a');
  p.circ(500, 444, 15, '#f2a65a');
  p.poly([490, 434, 493, 422, 500, 433], '#f2a65a');
  p.poly([502, 433, 509, 422, 511, 435], '#f2a65a');
  p.curve(492, 446, 497, 450, 503, 446, '#8a5a34', 2.2);
  p.curve(432, 454, 412, 450, 414, 436, '#f2a65a', 7);
  p.text('z', 524, 422, 17, '#a08bb0', 'center', 700, 'Georgia, serif');
  p.text('z', 538, 406, 13, '#b8a4c8', 'center', 700, 'Georgia, serif');
  // pendant lamp
  p.line(322, 0, 322, 16, '#6b4a3a', 4);
  p.poly([296, 40, 348, 40, 334, 16, 310, 16], '#2a9d8f');
  p.glow(322, 46, 36, 'rgba(255,230,160,.5)', 'rgba(255,230,160,0)');
  p.circ(322, 42, 7, '#ffe6a3');
}

// ---------------------------------------------------------------- Camp
function drawCamp(p, alt) {
  p.grad(0, 0, 640, 320, [[0, '#1d2a5e'], [0.55, '#4a4a8f'], [0.85, '#c96f8a'], [1, '#f2a65a']]);
  p.scatter(31, 90, 8, 8, 624, 190, (x, y, r) => {
    p.alpha(0.35 + r() * 0.65);
    p.circ(x, y, 1.2 + r() * 1.8, '#ffffff');
    p.alpha(1);
  });
  // one bright star (difference: missing)
  if (!alt) { p.star(252, 66, 11, '#fff3cf'); p.glow(252, 66, 26, 'rgba(255,243,207,.5)', 'rgba(255,243,207,0)'); }
  p.star(120, 110, 7, '#ffeeb0'); p.star(430, 44, 6, '#ffeeb0');
  // moon (difference: crescent vs full)
  p.glow(548, 78, 74, 'rgba(255,244,200,.55)', 'rgba(255,244,200,0)');
  if (alt) {
    p.circ(548, 78, 34, '#fdf3d0');
    p.circ(536, 66, 6, '#e8dcb4'); p.circ(560, 92, 8, '#e8dcb4'); p.circ(552, 60, 4.4, '#e8dcb4');
  } else {
    p.c.beginPath();
    p.c.arc(548, 78, 34, -1.25, 1.25);
    p.c.quadraticCurveTo(522, 78, 548 + 34 * Math.cos(-1.25), 78 + 34 * Math.sin(-1.25));
    p.c.closePath();
    p.c.fillStyle = '#fdf3d0';
    p.c.fill();
  }
  // mountains with snow caps: the cap hugs both slopes (its edges lie on
  // the mountain's own edges) and melts into a scalloped lower rim, so it
  // reads as snow settled on the peak rather than a floating arrowhead.
  const mountain = (x, base, w, h, col) => {
    p.poly([x - w / 2, base, x, base - h, x + w / 2, base], col);
    const peakY = base - h;
    const t = 0.24; // how far down each slope the snow reaches
    const lx = x - (w / 2) * t, rx = x + (w / 2) * t, edgeY = peakY + h * t;
    // scalloped rim, right slope back to left: alternating drips and rises
    const rim = [
      [x + w * 0.082, peakY + h * 0.30],
      [x + w * 0.042, peakY + h * 0.255],
      [x + w * 0.004, peakY + h * 0.315],
      [x - w * 0.038, peakY + h * 0.26],
      [x - w * 0.078, peakY + h * 0.305],
    ];
    p.c.beginPath();
    p.c.moveTo(lx, edgeY);
    p.c.lineTo(x, peakY);
    p.c.lineTo(rx, edgeY);
    for (const [px, py] of rim) {
      // control point below the rim point gives each drip a rounded belly
      p.c.quadraticCurveTo(px + w * 0.02, py + h * 0.045, px, py);
    }
    p.c.quadraticCurveTo(lx + w * 0.02, edgeY + h * 0.04, lx, edgeY);
    p.c.closePath();
    p.c.fillStyle = '#f4f7ff';
    p.c.fill();
    // faint blue shade on the right flank for a little dimension
    p.c.save();
    p.c.beginPath();
    p.c.moveTo(x, peakY);
    p.c.lineTo(rx, edgeY);
    p.c.quadraticCurveTo(x + w * 0.082, peakY + h * 0.335, x + w * 0.082, peakY + h * 0.30);
    p.c.quadraticCurveTo(x + w * 0.042, peakY + h * 0.29, x + w * 0.042, peakY + h * 0.255);
    p.c.quadraticCurveTo(x + w * 0.004, peakY + h * 0.35, x + w * 0.004, peakY + h * 0.315);
    p.c.closePath();
    p.c.clip();
    p.c.fillStyle = 'rgba(168,188,232,.45)';
    p.c.fillRect(x, peakY, w / 2, h * 0.4);
    p.c.restore();
  };
  mountain(120, 300, 320, 196, '#4a4a7d');
  mountain(360, 300, 380, 238, '#3d4070');
  mountain(580, 300, 300, 168, '#55558a');
  // lake
  p.grad(0, 296, 640, 84, [[0, '#7a6aa8'], [1, '#33477d']]);
  p.scatter(32, 40, 300, 304, 320, 66, (x, y, r) => {
    p.alpha(0.25 + r() * 0.45);
    p.rr(x, y, 10 + r() * 24, 2.8, 1.4, '#ffd9a0');
    p.alpha(1);
  });
  p.scatter(33, 34, 12, 304, 616, 66, (x, y, r) => {
    p.alpha(0.16 + r() * 0.3);
    p.rr(x, y, 8 + r() * 18, 2.4, 1.2, '#cfd8ff');
    p.alpha(1);
  });
  // canoe on the lake (difference: drifted)
  const canoeX = alt ? 470 : 424;
  p.poly([canoeX - 52, 336, canoeX + 52, 336, canoeX + 34, 352, canoeX - 34, 352], '#b4452f');
  p.rect(canoeX - 52, 331, 104, 6, '#8c3524');
  p.line(canoeX + 6, 330, canoeX + 34, 312, '#c9a86a', 4.4);
  p.ell(canoeX + 40, 308, 6, 11, '#c9a86a', 0.6);
  p.ell(canoeX, 360, 48, 4.6, 'rgba(255,255,255,.22)');
  // pine forest edges
  const pine = (x, y, s, col = '#24503e') => {
    p.rect(x - 4 * s, y - 18 * s, 8 * s, 18 * s, '#5b4030');
    p.poly([x - 30 * s, y - 14 * s, x + 30 * s, y - 14 * s, x, y - 66 * s], col);
    p.poly([x - 24 * s, y - 46 * s, x + 24 * s, y - 46 * s, x, y - 92 * s], col);
    p.poly([x - 17 * s, y - 74 * s, x + 17 * s, y - 74 * s, x, y - 114 * s], col);
  };
  pine(36, 372, 1.15); pine(88, 386, 0.9, '#2c5f49'); pine(606, 376, 1.1);
  pine(560, 390, 0.85, '#2c5f49'); pine(150, 366, 0.7, '#2c5f49'); pine(498, 364, 0.66);
  // owl on a branch (difference: owl absent)
  p.curve(0, 236, 60, 222, 118, 230, '#4a3220', 9);
  p.scatter(34, 8, 8, 206, 100, 26, (x, y, r) =>
    p.ell(x, y, 11, 5, r() > 0.5 ? '#2c5f49' : '#24503e', r() * 2 - 1));
  if (!alt) {
    p.ell(84, 196, 19, 26, '#a9713f');
    p.ell(84, 204, 12, 17, '#e8cf9f');
    p.circ(76, 178, 10, '#e8cf9f'); p.circ(92, 178, 10, '#e8cf9f');
    p.circ(76, 178, 4.6, '#2f2a44'); p.circ(92, 178, 4.6, '#2f2a44');
    p.circ(77.5, 176.5, 1.5, '#fff'); p.circ(93.5, 176.5, 1.5, '#fff');
    p.poly([80, 186, 88, 186, 84, 192], '#f2994a');
    p.poly([68, 160, 74, 148, 79, 161], '#a9713f');
    p.poly([90, 161, 95, 148, 100, 160], '#a9713f');
  }
  // shore + ground
  p.grad(0, 376, 640, 104, [[0, '#3d6a4a'], [1, '#26452f']]);
  p.scatter(35, 26, 8, 392, 624, 78, (x, y, r) => p.tuft(x, y, 0.8 + r() * 0.7, '#3f8a52'));
  p.scatter(36, 14, 8, 396, 624, 72, (x, y, r) => p.ell(x, y, 5 + r() * 8, 3.4 + r() * 3, '#6b7a72'));
  // tent (difference: colour)
  const tent = alt ? '#8e6cc8' : '#f2994a';
  const tentDark = alt ? '#6f4fa8' : '#d97c33';
  p.poly([96, 448, 196, 348, 296, 448], tent);
  p.poly([196, 348, 296, 448, 236, 448], tentDark);
  p.poly([160, 448, 196, 384, 232, 448], '#5b3a24');
  p.poly([176, 448, 196, 402, 216, 448], '#ffd98a');
  p.line(196, 348, 96, 448, 'rgba(90,50,20,.5)', 3);
  p.line(196, 348, 296, 448, 'rgba(90,50,20,.5)', 3);
  p.line(196, 348, 196, 326, '#8a5a34', 4);
  p.poly([196, 326, 224, 333, 196, 341], '#e4572e');
  p.line(110, 430, 82, 456, 'rgba(240,230,210,.7)', 2.4);
  p.line(282, 430, 310, 456, 'rgba(240,230,210,.7)', 2.4);
  // campfire (difference: flames bigger)
  const flame = alt ? 1.45 : 1;
  p.glow(372, 428, 84 * flame, 'rgba(255,170,80,.55)', 'rgba(255,170,80,0)');
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI;
    p.ell(372 + Math.cos(a) * 40, 452 - Math.sin(a) * 7, 11, 8, '#7d8894');
  }
  p.line(338, 452, 404, 438, '#6b4a2b', 10);
  p.line(404, 452, 340, 438, '#7a5433', 10);
  const fl = (x, h, w, col) => {
    p.c.beginPath();
    p.c.moveTo(x - w, 446);
    p.c.quadraticCurveTo(x - w * 0.7, 446 - h * 0.55, x, 446 - h);
    p.c.quadraticCurveTo(x + w * 0.7, 446 - h * 0.55, x + w, 446);
    p.c.closePath();
    p.c.fillStyle = col;
    p.c.fill();
  };
  fl(372, 62 * flame, 24, '#e4572e');
  fl(372, 46 * flame, 16, '#f2994a');
  fl(372, 30 * flame, 9, '#ffd94d');
  p.scatter(37, 10, 344, 372, 56, 52, (x, y, r) => {
    p.alpha(0.5 + r() * 0.5);
    p.circ(x, y, 1.8 + r() * 2, '#ffcf7d');
    p.alpha(1);
  });
  // log bench + marshmallow stick + mug
  p.rr(440, 436, 96, 22, 10, '#7a5433');
  p.circ(448, 447, 10, '#c9a86a'); p.circ(448, 447, 5.4, '#a9824f');
  p.line(452, 430, 402, 404, '#8a5a34', 3.4);
  p.rr(390, 394, 17, 14, 5, '#fdf6ec');
  p.rr(496, 414, 20, 22, 4, '#56c8d8');
  p.curve(516, 420, 528, 425, 516, 432, '#56c8d8', 4);
  // backpack + lantern
  p.rr(308, 414, 36, 44, 12, '#2a9d8f');
  p.rr(316, 432, 20, 20, 6, '#21867a');
  p.curve(316, 416, 326, 402, 338, 416, '#21867a', 5);
  p.glow(576, 436, 40, 'rgba(255,220,140,.6)', 'rgba(255,220,140,0)');
  p.rr(564, 418, 24, 34, 5, '#ffd98a', '#8a5a34', 3);
  p.line(576, 418, 576, 406, '#8a5a34', 3.4);
  p.circ(576, 435, 6, '#fff3cf');
  // signpost (difference: distance number)
  p.rect(472, 368, 9, 66, '#7a5433');
  p.poly([442, 366, 512, 366, 526, 378, 512, 390, 442, 390], '#a9713f');
  p.text(alt ? 'LAKE 5' : 'LAKE 2', 480, 379, 17, '#fdf6ec', 'center', 800, 'Verdana, sans-serif');
  p.poly([452, 396, 508, 396, 508, 414, 452, 414, 440, 405], '#8a5a34');
  p.text('CAMP', 478, 406, 14, '#fdf6ec', 'center', 800, 'Verdana, sans-serif');
  // fireflies
  p.scatter(38, 16, 16, 330, 608, 120, (x, y, r) => {
    p.alpha(0.4 + r() * 0.6);
    p.circ(x, y, 2.2, '#eaff9a');
    p.alpha(1);
  });
}

// ---------------------------------------------------------------- Rooftop
function drawRooftop(p, alt) {
  p.grad(0, 0, 640, 340, [[0, '#2c2a5e'], [0.55, '#7a4a7d'], [0.85, '#e07a5f'], [1, '#f2b04a']]);
  p.scatter(51, 60, 8, 8, 624, 150, (x, y, r) => {
    p.alpha(0.3 + r() * 0.7);
    p.circ(x, y, 1.1 + r() * 1.6, '#ffffff');
    p.alpha(1);
  });
  p.c.beginPath();
  p.c.arc(586, 62, 26, -1.25, 1.25);
  p.c.quadraticCurveTo(566, 62, 586 + 26 * Math.cos(-1.25), 62 + 26 * Math.sin(-1.25));
  p.c.closePath();
  p.c.fillStyle = '#fdf3d0';
  p.c.fill();
  // skyline layers
  const skyline = (seed, base, col, litRatio) => {
    const r = rng(seed);
    let x = -8;
    while (x < 640) {
      const w = 44 + r() * 56, h = 90 + r() * 170;
      p.rect(x, base - h, w, h, col);
      if (r() > 0.6) p.rect(x + w * 0.3, base - h - 12, w * 0.4, 12, col);
      for (let wy = base - h + 14; wy < base - 14; wy += 21) {
        for (let wx = x + 8; wx < x + w - 10; wx += 17) {
          if (r() < litRatio) p.rect(wx, wy, 8, 11, r() > 0.25 ? '#ffd98a' : '#bfe9f7');
        }
      }
      x += w + 4 + r() * 10;
    }
  };
  skyline(52, 348, '#4a4478', 0.34);
  skyline(53, 356, '#35315e', 0.42);
  // billboard (difference: word)
  p.rect(428, 196, 10, 96, '#2c2a44');
  p.rect(540, 196, 10, 96, '#2c2a44');
  p.rr(404, 104, 176, 96, 8, '#fdf6ec', '#2c2a44', 5);
  p.grad(410, 110, 164, 84, [[0, '#3b4a8f'], [1, '#7a4a7d']]);
  p.text(alt ? 'ROCK' : 'JAZZ', 492, 140, 46, '#ffd94d', 'center', 900, 'Verdana, sans-serif');
  p.text('★ LIVE ★', 492, 176, 17, '#fdf6ec', 'center', 700, 'Verdana, sans-serif');
  for (let i = 0; i < 8; i++) {
    p.circ(416 + i * 22, 112, 3.6, '#ffd98a');
    p.circ(416 + i * 22, 192, 3.6, '#ffd98a');
  }
  // water tower (difference: warning light missing)
  p.line(96, 300, 116, 196, '#3a3550', 7);
  p.line(168, 300, 148, 196, '#3a3550', 7);
  p.line(104, 262, 160, 262, '#3a3550', 5);
  p.line(104, 262, 160, 226, '#3a3550', 3.4);
  p.line(160, 262, 104, 226, '#3a3550', 3.4);
  p.poly([92, 200, 172, 200, 162, 128, 102, 128], '#8a5a4a');
  for (let i = 1; i < 4; i++) p.line(94 + i * 2, 200 - i * 18, 170 - i * 2, 200 - i * 18, 'rgba(60,35,25,.5)', 3);
  p.poly([88, 128, 132, 92, 176, 128], '#6b4238');
  p.line(132, 92, 132, 66, '#3a3550', 4);
  if (!alt) {
    p.glow(132, 60, 24, 'rgba(255,90,90,.7)', 'rgba(255,90,90,0)');
    p.circ(132, 60, 6, '#ff5a5a');
  }
  // heart-shaped lit window on a near building (difference: missing)
  p.rect(196, 216, 92, 140, '#2c2a4e');
  p.scatter(54, 12, 206, 228, 72, 116, (x, y, r) => {
    if (r() > 0.35) p.rect(x, y, 10, 13, '#ffd98a');
  });
  if (!alt) {
    p.save();
    p.translate(242, 262);
    p.c.beginPath();
    p.c.moveTo(0, 12);
    p.c.bezierCurveTo(-20, -4, -11, -20, 0, -9);
    p.c.bezierCurveTo(11, -20, 20, -4, 0, 12);
    p.c.fillStyle = '#ff8fab';
    p.c.fill();
    p.restore();
  }
  // rooftop floor + parapet
  p.grad(0, 356, 640, 124, [[0, '#5d5178'], [1, '#453d5e']]);
  p.rect(0, 344, 640, 16, '#6b5f8a');
  p.scatter(55, 26, 8, 372, 624, 96, (x, y, r) => p.rr(x, y, 14 + r() * 26, 3, 1.5, 'rgba(255,255,255,.09)'));
  // string lights across the roof (difference: one bulb dark)
  const bulbRow = (x1, y1, x2, y2, sag, darkIndex) => {
    const cx = (x1 + x2) / 2, cy = Math.max(y1, y2) + sag;
    p.curve(x1, y1, cx, cy, x2, y2, 'rgba(30,26,40,.85)', 2.4);
    for (let i = 0; i < 9; i++) {
      const t = (i + 0.5) / 9, u = 1 - t;
      const x = u * u * x1 + 2 * u * t * cx + t * t * x2;
      const y = u * u * y1 + 2 * u * t * cy + t * t * y2;
      p.line(x, y, x, y + 8, 'rgba(30,26,40,.85)', 2.2);
      if (i === darkIndex) {
        p.circ(x, y + 15, 6, '#5d6470');
      } else {
        p.glow(x, y + 15, 17, 'rgba(255,205,110,.55)', 'rgba(255,205,110,0)');
        p.circ(x, y + 15, 6, '#ffd98a');
      }
    }
  };
  p.line(24, 356, 24, 238, '#3a3550', 6);
  p.line(616, 356, 616, 238, '#3a3550', 6);
  bulbRow(24, 242, 320, 252, 54, alt ? 4 : -1);
  bulbRow(320, 252, 616, 242, 54, -1);
  // pigeons on the parapet (difference: one missing)
  const pigeon = (x, y, flip) => {
    p.save(); p.translate(x, y); p.scale(flip, 1);
    p.ell(0, 0, 17, 12, '#9aa5c4');
    p.circ(14, -10, 8, '#7d8ab0');
    p.poly([21, -10, 30, -7, 21, -5], '#f2994a');
    p.circ(16, -12, 1.9, '#222');
    p.poly([-14, -2, -30, -10, -28, 4], '#7d8ab0');
    p.ell(0, -2, 11, 7, '#b8c2dc', -0.3);
    p.line(-3, 11, -3, 17, '#e4572e', 2.4);
    p.line(5, 11, 5, 17, '#e4572e', 2.4);
    p.restore();
  };
  pigeon(318, 326, 1);
  pigeon(366, 328, -1);
  if (!alt) pigeon(414, 326, 1);
  // cafe table + chairs + plant pots (difference: flower colour)
  p.ell(196, 428, 62, 13, '#fdf6ec');
  p.line(196, 428, 196, 468, '#3a3550', 7);
  p.ell(196, 470, 30, 6, '#3a3550');
  p.rr(168, 402, 22, 24, 4, '#ef6f6c');
  p.curve(190, 408, 202, 413, 190, 420, '#ef6f6c', 4);
  p.rr(206, 406, 18, 20, 4, '#56c8d8');
  const potPlant = (x, col) => {
    p.poly([x - 24, 430, x + 24, 430, x + 17, 470, x - 17, 470], '#c96f4a');
    p.rect(x - 26, 420, 52, 12, '#b45f3d');
    p.scatter(x, 9, x - 22, 382, 44, 36, (lx, ly, r) =>
      p.ell(lx, ly, 12, 6, r() > 0.5 ? '#4da35e' : '#3e8e4f', r() * 2 - 1));
    p.flower(x - 12, 402, 0.95, col);
    p.flower(x + 14, 394, 0.85, col);
  };
  potPlant(84, alt ? '#b388eb' : '#ef6f9c');
  potPlant(300, '#ffd94d');
  // telescope (difference: swung to a new angle)
  const teleA = alt ? -0.28 : -0.72;
  p.save();
  p.translate(512, 412);
  p.rotate(teleA);
  p.rr(-14, -17, 118, 34, 14, '#c9d4e0', '#8a97a8', 3);
  p.rr(88, -19, 20, 38, 7, '#4a90d9');
  p.rr(-34, -9, 22, 18, 6, '#4a4a55');
  p.circ(98, 0, 10, '#bfe9f7');
  p.restore();
  p.line(512, 412, 478, 472, '#8a5a34', 7);
  p.line(512, 412, 546, 472, '#8a5a34', 7);
  p.line(512, 412, 512, 472, '#7a4f28', 7);
  p.circ(512, 412, 9, '#4a4a55');
  // cat watching the city + rug + cushions
  p.ell(404, 458, 76, 15, '#b4452f');
  p.ell(404, 458, 56, 10, '#d96a4a');
  p.cat(404, 458, 1.1, '#3a3550', 1);
  p.rr(318, 428, 38, 30, 9, '#f2b04a');
  p.rr(452, 428, 38, 30, 9, '#56a8a0');
  // clothesline with laundry
  p.line(24, 300, 196, 288, 'rgba(240,235,225,.75)', 2.2);
  p.rr(52, 294, 34, 42, 3, '#fdf6ec');
  p.rr(96, 292, 30, 36, 3, '#f49ac1');
  p.rr(136, 290, 34, 44, 3, '#56c8d8');
  for (const x of [58, 80, 102, 120, 142, 164]) p.rect(x, 286, 5, 12, '#ffd94d');
}

// ---------------------------------------------------------------- Aquarium
function drawAquarium(p, alt) {
  p.grad(0, 0, 640, 480, [[0, '#1b6ca8'], [0.5, '#155e8a'], [1, '#0d3d63']]);
  // light rays from the surface
  for (const [x, w] of [[70, 70], [230, 96], [420, 76], [540, 60]]) {
    p.alpha(0.13);
    p.poly([x, 0, x + w, 0, x + w + 90, 480, x + 60, 480], '#cdeffd');
    p.alpha(1);
  }
  p.scatter(61, 50, 8, 8, 624, 300, (x, y, r) => {
    p.alpha(0.25 + r() * 0.5);
    p.circ(x, y, 1 + r() * 2.2, '#eaf7ff', 'rgba(234,247,255,.6)', 1);
    p.alpha(1);
  });
  // distant rock silhouettes
  p.poly([0, 480, 0, 300, 70, 262, 130, 330, 150, 480], '#0f4a73');
  p.poly([640, 480, 640, 280, 566, 244, 512, 340, 496, 480], '#0f4a73');
  // sandy floor
  p.grad(0, 420, 640, 60, [[0, '#f2dcab'], [1, '#dec184']]);
  p.ell(160, 428, 220, 26, '#f2dcab');
  p.ell(500, 432, 220, 24, '#eed49c');
  p.scatter(62, 36, 10, 430, 620, 42, (x, y, r) => p.ell(x, y, 3 + r() * 6, 2 + r() * 2.6, '#cbb078'));
  // seaweed
  const weed = (x, h, col) => {
    for (let i = -1; i <= 1; i++) {
      p.curve(x + i * 12, 452, x + i * 22, 452 - h * 0.55, x + i * 8, 452 - h, col, 8);
    }
  };
  weed(52, 150, '#2a9d6f'); weed(120, 104, '#35b57f');
  weed(596, 168, '#2a9d6f'); weed(452, 92, '#35b57f');
  // coral clusters
  const coral = (x, y, col, s = 1) => {
    p.line(x, y, x, y - 40 * s, col, 9 * s);
    p.line(x, y - 24 * s, x - 24 * s, y - 48 * s, col, 7 * s);
    p.line(x, y - 30 * s, x + 22 * s, y - 56 * s, col, 7 * s);
    p.line(x - 24 * s, y - 48 * s, x - 34 * s, y - 66 * s, col, 5.4 * s);
    p.line(x + 22 * s, y - 56 * s, x + 34 * s, y - 72 * s, col, 5.4 * s);
    for (const [dx, dy] of [[0, -44], [-36, -70], [36, -76], [-24, -52], [22, -60]]) {
      p.circ(x + dx * s, y + dy * s, 6 * s, col);
    }
  };
  coral(96, 452, '#ff8fab', 1);
  coral(560, 456, '#f2994a', 0.85);
  coral(214, 458, '#b388eb', 0.7);
  // anemone + shells
  p.scatter(63, 12, 150, 428, 44, 18, (x, y) => p.line(x, y + 12, x, y, '#ef6f9c', 4.4));
  const shell = (x, y, col) => {
    p.c.beginPath();
    p.c.arc(x, y, 15, Math.PI, 0);
    p.c.closePath();
    p.c.fillStyle = col;
    p.c.fill();
    for (let i = -2; i <= 2; i++) p.line(x, y, x + i * 6.4, y - 13, 'rgba(120,80,60,.45)', 2);
  };
  shell(258, 460, '#f7c8d8'); shell(428, 464, '#f2dcab');
  // starfish (difference: missing)
  if (!alt) {
    p.save(); p.translate(150, 444); p.rotate(0.4);
    p.star(0, 0, 21, '#f2994a');
    p.scatter(64, 8, -11, -11, 22, 22, (x, y) => p.circ(x, y, 2, '#d97c33'));
    p.restore();
  }
  p.save(); p.translate(492, 452); p.rotate(-0.3); p.star(0, 0, 15, '#ef6f9c'); p.restore();
  // treasure chest (difference: gems change colour)
  p.rr(282, 404, 84, 46, 7, '#8a5a34', '#5f3d22', 3);
  p.c.beginPath();
  p.c.arc(324, 406, 42, Math.PI, 0);
  p.c.closePath();
  p.c.fillStyle = '#a9713f';
  p.c.fill();
  p.c.strokeStyle = '#5f3d22';
  p.c.lineWidth = 3;
  p.c.stroke();
  for (const dx of [-26, 0, 26]) p.line(324 + dx, 372, 324 + dx, 448, '#5f3d22', 4);
  p.rr(314, 398, 20, 24, 4, '#ffd94d', '#c9a227', 2.4);
  p.circ(324, 409, 4.4, '#8a6d1a');
  const gem = alt ? '#56c8d8' : '#d92b4f';
  p.circ(298, 392, 7, gem); p.circ(350, 392, 7, gem); p.circ(324, 382, 8, gem);
  p.circ(310, 386, 6, '#ffd94d'); p.circ(338, 386, 6, '#ffd94d');
  p.scatter(65, 12, 268, 446, 112, 22, (x, y, r) => p.circ(x, y, 5 + r() * 3, '#ffd94d', '#c9a227', 1.6));
  // little castle ornament (difference: flag missing)
  p.rr(516, 392, 76, 58, 5, '#c9b8a8', '#a08b74', 3);
  p.rr(508, 362, 26, 88, 5, '#d9c8b4', '#a08b74', 3);
  p.rr(574, 362, 26, 88, 5, '#d9c8b4', '#a08b74', 3);
  for (const x of [508, 574]) for (let i = 0; i < 3; i++) p.rect(x + 2 + i * 9, 352, 7, 12, '#d9c8b4');
  p.poly([502, 354, 521, 326, 540, 354], '#e4572e');
  p.poly([568, 354, 587, 326, 606, 354], '#e4572e');
  if (!alt) {
    p.line(587, 326, 587, 300, '#8a5a34', 3.4);
    p.poly([587, 300, 612, 307, 587, 315], '#ffd94d');
  }
  p.rr(540, 414, 28, 36, 12, '#5b4030');
  p.rr(517, 382, 10, 15, 5, '#ffd98a');
  p.rr(581, 382, 10, 15, 5, '#ffd98a');
  // jellyfish (difference: colour)
  const jelly = (x, y, s, col, dark) => {
    p.alpha(0.88);
    p.c.beginPath();
    p.c.arc(x, y, 30 * s, Math.PI, 0);
    p.c.quadraticCurveTo(x + 18 * s, y + 12 * s, x, y + 8 * s);
    p.c.quadraticCurveTo(x - 18 * s, y + 12 * s, x - 30 * s, y);
    p.c.closePath();
    p.c.fillStyle = col;
    p.c.fill();
    p.alpha(1);
    p.circ(x - 10 * s, y - 14 * s, 6 * s, 'rgba(255,255,255,.55)');
    for (let i = -2; i <= 2; i++) {
      p.curve(x + i * 11 * s, y + 8 * s, x + i * 15 * s, y + 34 * s, x + i * 9 * s, y + 58 * s, dark, 3.4 * s);
    }
  };
  jelly(96, 118, 1, alt ? '#b388eb' : '#f49ac1', alt ? '#9a6fd6' : '#ef6f9c');
  jelly(548, 86, 0.72, '#8fd0f2', '#56a8d8');
  // school of small fish (difference: one missing)
  const fish = (x, y, s, col, flip = 1) => {
    p.save(); p.translate(x, y); p.scale(flip * s, s);
    p.ell(0, 0, 22, 12, col);
    p.poly([-18, 0, -34, -13, -34, 13], col);
    p.poly([-2, -10, 8, -19, 12, -8], col);
    p.circ(12, -3, 3, '#123');
    p.curve(4, -9, 0, 0, 4, 9, 'rgba(255,255,255,.55)', 3);
    p.restore();
  };
  fish(168, 120, 0.8, '#ffd94d');
  fish(222, 96, 0.7, '#f2994a');
  fish(228, 146, 0.75, '#ffd94d');
  fish(282, 118, 0.65, '#f2b04a');
  fish(176, 168, 0.62, '#f2994a');
  if (!alt) fish(268, 168, 0.7, '#ffd94d');
  // turtle (difference: shell pattern)
  p.save(); p.translate(452, 168); p.rotate(-0.12);
  p.ell(-52, 20, 22, 10, '#5aa86f', 0.7);
  p.ell(48, 26, 24, 11, '#5aa86f', -0.6);
  p.ell(52, -24, 20, 9, '#6fbc82', 0.5);
  p.ell(0, 0, 58, 40, '#3e8e5a');
  p.ell(0, -4, 48, 31, '#57ab6e');
  if (alt) {
    for (const dx of [-30, -10, 10, 30]) p.curve(dx, -30, dx + 6, 0, dx, 26, '#2f7040', 7);
  } else {
    for (const [dx, dy] of [[-26, -12], [0, -18], [26, -12], [-14, 8], [14, 8], [0, -2]]) {
      p.circ(dx, dy, 10, '#2f7040');
      p.circ(dx, dy, 5.4, '#3e8e5a');
    }
  }
  p.circ(70, -12, 17, '#6fbc82');
  p.circ(76, -16, 3.2, '#123');
  p.curve(78, -6, 84, -3, 89, -6, '#2f7040', 2.4);
  p.circ(66, -4, 5, 'rgba(244,154,193,.65)');
  p.restore();
  // big angelfish (difference: size)
  const bigS = alt ? 1.05 : 1.5;
  p.save(); p.translate(498, 284); p.scale(-bigS, bigS);
  p.ell(0, 0, 34, 30, '#56c8d8');
  p.poly([-26, 0, -52, -24, -52, 24], '#3aa8bc');
  p.poly([-6, -26, 12, -46, 20, -22], '#3aa8bc');
  p.poly([-6, 26, 12, 46, 20, 22], '#3aa8bc');
  for (const dx of [-12, 4, 18]) p.curve(dx, -26, dx - 5, 0, dx, 26, '#fdf6ec', 7);
  p.circ(22, -8, 4, '#123');
  p.restore();
  // clownfish near the anemone + bubbles from the chest
  fish(196, 396, 0.85, '#f2994a');
  p.save(); p.translate(196, 396); p.scale(0.85, 0.85);
  p.curve(2, -11, -3, 0, 2, 11, '#ffffff', 6);
  p.curve(-13, -8, -17, 0, -13, 8, '#ffffff', 5);
  p.restore();
  p.scatter(66, 9, 306, 300, 40, 66, (x, y, r) =>
    p.circ(x, y, 3 + r() * 5, 'rgba(234,247,255,.28)', 'rgba(234,247,255,.75)', 1.4));
}

// ---------------------------------------------------------------- registry
export const SCENES = [
  {
    id: 'harbor', name: 'Harbor at Dusk', sub: 'Sails, gulls and a lighthouse',
    time: 150,
    diffs: [
      { x: 553, y: 252, r: 44, label: 'lighthouse stripes' },
      { x: 317, y: 314, r: 34, label: 'sail number' },
      { x: 152, y: 122, r: 30, label: 'missing bird' },
      { x: 116, y: 344, r: 36, label: 'pier lamp' },
      { x: 245, y: 394, r: 34, label: 'missing barrel' },
      { x: 430, y: 392, r: 52, label: 'drifted boat' },
      { x: 320, y: 252, r: 48, label: 'smaller sun' },
    ],
    draw: drawHarbor,
  },
  {
    id: 'garden', name: 'Garden Tea Party', sub: 'Cake, balloons and a cat',
    time: 150,
    diffs: [
      { x: 330, y: 172, r: 62, label: 'parasol pattern' },
      { x: 378, y: 272, r: 30, label: 'missing cherry' },
      { x: 272, y: 314, r: 42, label: 'teapot colour' },
      { x: 508, y: 424, r: 44, label: 'missing cat' },
      { x: 118, y: 238, r: 40, label: 'missing balloon' },
      { x: 152, y: 424, r: 56, label: 'moved watering can' },
      { x: 596, y: 318, r: 48, label: 'bigger sunflower' },
    ],
    draw: drawGarden,
  },
  {
    id: 'kitchen', name: 'Cozy Kitchen', sub: 'Fresh bread and a sleeping cat',
    time: 165,
    diffs: [
      { x: 532, y: 104, r: 48, label: 'clock time' },
      { x: 197, y: 124, r: 36, label: 'missing jar' },
      { x: 580, y: 290, r: 44, label: 'kettle colour' },
      { x: 88, y: 372, r: 52, label: 'magnet word' },
      { x: 262, y: 132, r: 52, label: 'curtain pattern', pts: [[262, 132], [390, 132]] },
      { x: 322, y: 352, r: 52, label: 'missing banana' },
      { x: 532, y: 212, r: 36, label: 'missing pan' },
    ],
    draw: drawKitchen,
  },
  {
    id: 'camp', name: 'Mountain Camp', sub: 'Moonlight over the lake',
    time: 165,
    diffs: [
      { x: 548, y: 78, r: 46, label: 'full moon' },
      { x: 196, y: 398, r: 62, label: 'tent colour' },
      { x: 482, y: 378, r: 48, label: 'signpost number' },
      { x: 84, y: 192, r: 44, label: 'missing owl' },
      { x: 372, y: 412, r: 50, label: 'bigger flames' },
      { x: 252, y: 66, r: 34, label: 'missing star' },
      { x: 447, y: 338, r: 60, label: 'drifted canoe' },
    ],
    draw: drawCamp,
  },
  {
    id: 'rooftop', name: 'City Rooftop', sub: 'String lights above the skyline',
    time: 180,
    diffs: [
      { x: 492, y: 150, r: 62, label: 'billboard word' },
      { x: 132, y: 66, r: 36, label: 'missing beacon' },
      { x: 414, y: 326, r: 40, label: 'missing pigeon' },
      { x: 540, y: 384, r: 62, label: 'swung telescope' },
      { x: 84, y: 402, r: 48, label: 'flower colour' },
      { x: 172, y: 292, r: 40, label: 'dark bulb' },
      { x: 242, y: 260, r: 40, label: 'heart window' },
    ],
    draw: drawRooftop,
  },
  {
    id: 'aquarium', name: 'The Aquarium', sub: 'A turtle, a chest and a castle',
    time: 180,
    diffs: [
      { x: 452, y: 168, r: 62, label: 'turtle shell' },
      { x: 268, y: 168, r: 40, label: 'missing fish' },
      { x: 324, y: 390, r: 48, label: 'gem colour' },
      { x: 96, y: 132, r: 52, label: 'jellyfish colour' },
      { x: 150, y: 444, r: 36, label: 'missing starfish' },
      { x: 498, y: 284, r: 58, label: 'smaller angelfish' },
      { x: 598, y: 308, r: 36, label: 'missing flag' },
    ],
    draw: drawAquarium,
  },
];
