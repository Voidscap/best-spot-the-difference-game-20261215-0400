// art.js — tiny vector-drawing toolkit for Twin Postcards.
// Every scene is painted with these helpers in a fixed 640x480 picture space,
// so the original and the altered copy share one painter and differ only
// where a difference flag flips a detail.

export const PW = 640; // picture width
export const PH = 480; // picture height

// Deterministic pseudo-random generator: the same seed paints the same
// scatter of stars, flowers or pebbles on both pictures, every frame.
export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// A painter wraps a 2D context with shorthand shape helpers.
export class Painter {
  constructor(ctx) {
    this.c = ctx;
  }

  // Vertical linear gradient fill over a rect.
  grad(x, y, w, h, stops) {
    const g = this.c.createLinearGradient(x, y, x, y + h);
    for (const [at, col] of stops) g.addColorStop(at, col);
    this.c.fillStyle = g;
    this.c.fillRect(x, y, w, h);
  }

  // Radial gradient disc (glows, suns, lamps).
  glow(x, y, r, inner, outer) {
    const g = this.c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, inner);
    g.addColorStop(1, outer);
    this.c.fillStyle = g;
    this.c.beginPath();
    this.c.arc(x, y, r, 0, Math.PI * 2);
    this.c.fill();
  }

  rect(x, y, w, h, col) {
    this.c.fillStyle = col;
    this.c.fillRect(x, y, w, h);
  }

  // Rounded rect, optionally stroked.
  rr(x, y, w, h, r, col, stroke, lw = 2) {
    const c = this.c;
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
    if (col) { c.fillStyle = col; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
  }

  circ(x, y, r, col, stroke, lw = 2) {
    const c = this.c;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    if (col) { c.fillStyle = col; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
  }

  ell(x, y, rx, ry, col, rot = 0) {
    const c = this.c;
    c.beginPath();
    c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
    c.fillStyle = col;
    c.fill();
  }

  // Polygon from a flat [x1,y1,x2,y2,...] list.
  poly(pts, col, stroke, lw = 2) {
    const c = this.c;
    c.beginPath();
    c.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.closePath();
    if (col) { c.fillStyle = col; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
  }

  line(x1, y1, x2, y2, col, lw = 2, cap = 'round') {
    const c = this.c;
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.strokeStyle = col;
    c.lineWidth = lw;
    c.lineCap = cap;
    c.stroke();
  }

  // Quadratic curve stroke.
  curve(x1, y1, cx, cy, x2, y2, col, lw = 2) {
    const c = this.c;
    c.beginPath();
    c.moveTo(x1, y1);
    c.quadraticCurveTo(cx, cy, x2, y2);
    c.strokeStyle = col;
    c.lineWidth = lw;
    c.lineCap = 'round';
    c.stroke();
  }

  text(str, x, y, size, col, align = 'center', weight = 700, font = 'Georgia, "Times New Roman", serif') {
    const c = this.c;
    c.fillStyle = col;
    c.font = `${weight} ${size}px ${font}`;
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.fillText(str, x, y);
  }

  save() { this.c.save(); }
  restore() { this.c.restore(); }
  alpha(a) { this.c.globalAlpha = a; }
  translate(x, y) { this.c.translate(x, y); }
  rotate(a) { this.c.rotate(a); }
  scale(x, y) { this.c.scale(x, y); }

  // ---- shared scenery pieces -------------------------------------------

  // Puffy cloud made of overlapping ellipses.
  cloud(x, y, s, col = 'rgba(255,255,255,0.92)') {
    this.ell(x, y, 46 * s, 20 * s, col);
    this.ell(x - 34 * s, y + 6 * s, 32 * s, 15 * s, col);
    this.ell(x + 36 * s, y + 6 * s, 34 * s, 16 * s, col);
    this.ell(x + 4 * s, y - 12 * s, 30 * s, 17 * s, col);
  }

  // Little "m"-shaped bird.
  bird(x, y, s, col = '#33415c') {
    this.curve(x - 12 * s, y, x - 5 * s, y - 7 * s, x, y, col, 2.4 * s);
    this.curve(x, y, x + 5 * s, y - 7 * s, x + 12 * s, y, col, 2.4 * s);
  }

  star(x, y, r, col = '#fff7d6') {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? r : r * 0.45;
      pts.push(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
    }
    this.poly(pts, col);
  }

  // Scatter of small stars/dots in a box, seeded so both copies match.
  scatter(seed, n, x, y, w, h, fn) {
    const r = rng(seed);
    for (let i = 0; i < n; i++) fn(x + r() * w, y + r() * h, r);
  }

  // Round leafy tree: trunk + layered canopy blobs + fruit dots.
  tree(x, y, s, leaf = '#3e8e4f', dark = '#2f7040', fruit = null) {
    this.poly([x - 7 * s, y, x + 7 * s, y, x + 4 * s, y - 62 * s, x - 4 * s, y - 62 * s], '#7a4a2b');
    this.circ(x, y - 96 * s, 44 * s, dark);
    this.circ(x - 34 * s, y - 74 * s, 32 * s, leaf);
    this.circ(x + 34 * s, y - 74 * s, 32 * s, leaf);
    this.circ(x, y - 116 * s, 34 * s, leaf);
    this.circ(x - 14 * s, y - 128 * s, 20 * s, dark);
    if (fruit) {
      const r = rng(Math.round(x * 7 + y));
      for (let i = 0; i < 9; i++) {
        const a = r() * Math.PI * 2, d = r() * 42 * s;
        this.circ(x + Math.cos(a) * d, y - 92 * s + Math.sin(a) * d * 0.8, 4.5 * s, fruit);
      }
    }
  }

  // Simple five-petal flower on a stem.
  flower(x, y, s, petal, center = '#ffd94d') {
    this.line(x, y, x, y - 18 * s, '#3e8e4f', 2.4 * s);
    this.ell(x - 6 * s, y - 8 * s, 7 * s, 3.4 * s, '#4da35e', -0.6);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      this.circ(x + Math.cos(a) * 7 * s, y - 24 * s + Math.sin(a) * 7 * s, 6 * s, petal);
    }
    this.circ(x, y - 24 * s, 4.6 * s, center);
  }

  // Grass tuft: three blades.
  tuft(x, y, s, col = '#4da35e') {
    this.curve(x, y, x - 5 * s, y - 12 * s, x - 9 * s, y - 16 * s, col, 2.2 * s);
    this.curve(x, y, x, y - 13 * s, x + 1 * s, y - 19 * s, col, 2.2 * s);
    this.curve(x, y, x + 5 * s, y - 12 * s, x + 10 * s, y - 15 * s, col, 2.2 * s);
  }

  // Cat sitting, side profile. flip = -1 faces left.
  cat(x, y, s, col = '#f2a65a', flip = 1) {
    this.save();
    this.translate(x, y);
    this.scale(flip * s, s);
    this.ell(0, -16, 20, 17, col);                    // body
    this.circ(15, -38, 13, col);                      // head
    this.poly([6, -47, 9, -60, 15, -49], col);        // ear
    this.poly([16, -49, 23, -60, 25, -46], col);      // ear
    this.curve(-18, -8, -34, -6, -32, -26, col, 6);   // tail
    this.ell(12, -3, 12, 5, col);                     // front paw
    this.circ(19, -39, 2, '#333');                    // eye
    this.line(24, -34, 33, -35, 'rgba(60,60,60,.55)', 1.2); // whisker
    this.line(24, -32, 33, -30, 'rgba(60,60,60,.55)', 1.2);
    this.restore();
  }

  // Hanging string of pennant flags between two points.
  bunting(x1, y1, x2, y2, sag, cols, n = 9, flagH = 20) {
    const cx = (x1 + x2) / 2, cy = Math.max(y1, y2) + sag;
    this.curve(x1, y1, cx, cy, x2, y2, 'rgba(70,50,40,.75)', 2);
    for (let i = 0; i < n; i++) {
      const t0 = (i + 0.12) / n, t1 = (i + 0.88) / n;
      const pt = (t) => {
        const u = 1 - t;
        return [u * u * x1 + 2 * u * t * cx + t * t * x2,
                u * u * y1 + 2 * u * t * cy + t * t * y2];
      };
      const [ax, ay] = pt(t0), [bx, by] = pt(t1);
      this.poly([ax, ay, bx, by, (ax + bx) / 2, (ay + by) / 2 + flagH], cols[i % cols.length]);
    }
  }

  // String of round bulbs between two points.
  bulbString(x1, y1, x2, y2, sag, n = 8, col = '#ffd98a') {
    const cx = (x1 + x2) / 2, cy = Math.max(y1, y2) + sag;
    this.curve(x1, y1, cx, cy, x2, y2, 'rgba(40,34,30,.8)', 2);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, u = 1 - t;
      const x = u * u * x1 + 2 * u * t * cx + t * t * x2;
      const y = u * u * y1 + 2 * u * t * cy + t * t * y2;
      this.line(x, y, x, y + 7, 'rgba(40,34,30,.8)', 2);
      this.glow(x, y + 13, 15, 'rgba(255,205,110,.55)', 'rgba(255,205,110,0)');
      this.circ(x, y + 13, 5.5, col);
    }
  }
}
