import { clamp, dot, fade, glow, GROUND, H, lerp, mod, poly, rnd, rr, seg, vgrad, W, type Ctx } from './draw';

const TW = 1920;
const TH = 470;
export interface Backdrop { far: HTMLCanvasElement; mid: HTMLCanvasElement; midLit: HTMLCanvasElement; near: HTMLCanvasElement; nearLit: HTMLCanvasElement }

function tile(scale: number): [HTMLCanvasElement, Ctx] {
  const cv = document.createElement('canvas');
  cv.width = Math.round(TW * scale);
  cv.height = Math.round(TH * scale);
  const c = cv.getContext('2d')!;
  c.scale(cv.width / TW, cv.height / TH);
  return [cv, c];
}

/** Paint one seamless strip of buildings; windows go to `lit` so they can switch on as night falls. */
function strip(c: Ctx, lit: Ctx, seed: number, minH: number, maxH: number, minW: number, maxW: number, cTop: string, cBot: string, win: number, dens: number) {
  let x = 0;
  let i = 0;
  while (x < TW) {
    i++;
    const r = (k: number) => rnd(seed * 97 + i * 13.7 + k * 3.1);
    let w = lerp(minW, maxW, r(1));
    if (TW - x - w < minW) w = TW - x;
    const h = lerp(minH, maxH, Math.pow(r(2), 1.5));
    const y = TH - h;
    const g = vgrad(c, y, TH, cTop, cBot);
    const kind = Math.floor(r(3) * 6);
    c.fillStyle = g;
    c.fillRect(x, y, w + 0.6, h);
    const m = x + w / 2;
    if (kind === 0) { c.fillRect(m - 1.5, y - 46, 3, 46); c.fillRect(m - w * 0.2, y - 12, w * 0.4, 13); }
    else if (kind === 1) poly(c, [x, y + 1, x + w, y + 1, x + w, y - w * 0.32], g);
    else if (kind === 2) { c.fillRect(x + w * 0.16, y - 20, w * 0.68, 21); c.fillRect(x + w * 0.32, y - 36, w * 0.36, 17); }
    else if (kind === 3) { c.beginPath(); c.arc(m, y + 1, w * 0.3, Math.PI, 0); c.fill(); c.fillRect(m - 1, y - w * 0.3 - 18, 2, 20); }
    else if (kind === 4) { rr(c, x + w * 0.55, y - 27, 24, 17, 3, g); poly(c, [x + w * 0.55 - 2, y - 26, x + w * 0.55 + 12, y - 37, x + w * 0.55 + 26, y - 26], g); c.fillRect(x + w * 0.55 + 3, y - 12, 3, 13); c.fillRect(x + w * 0.55 + 18, y - 12, 3, 13); }
    c.fillStyle = 'rgba(255,190,190,0.07)';
    c.fillRect(x, y, w * 0.09, h);
    const gx = win * 2.1;
    const gy = win * 2.3;
    const cols = Math.floor((w - win * 1.6) / gx);
    const ox = x + (w - cols * gx + gx - win) / 2;
    const band = r(5) > 0.75;
    for (let a = 0; a < cols; a++) for (let b = 0; b < (h - win * 2) / gy; b++) {
      const q = rnd(seed * 31 + i * 57 + a * 7.3 + b * 19.1);
      if (q > dens) continue;
      const v = rnd(q * 991 + a);
      lit.fillStyle = v > 0.9 ? '#9adfff' : v > 0.6 ? '#ffb468' : v > 0.25 ? '#ffd78a' : '#ff9f7a';
      lit.globalAlpha = 0.35 + 0.65 * rnd(q * 77);
      lit.fillRect(ox + a * gx, y + win * 1.5 + b * gy, band ? gx : win, win * 1.25);
    }
    lit.globalAlpha = 1;
    x += w;
  }
}

export function buildBackdrop(scale: number): Backdrop {
  const [far, f] = tile(scale);
  const [mid, m] = tile(scale);
  const [midLit, ml] = tile(scale);
  const [near, n] = tile(scale);
  const [nearLit, nl] = tile(scale);
  strip(f, f, 3, 130, 400, 46, 96, '#6a4f94', '#4a3f80', 4, 0.16);
  strip(m, ml, 8, 90, 310, 70, 130, '#3d3170', '#2b2558', 6, 0.36);
  strip(n, nl, 21, 40, 190, 100, 190, '#231c4a', '#181538', 9, 0.4);
  return { far, mid, midLit, near, nearLit };
}

type RGB = [number, number, number];
const SKY: { at: number; s: [RGB, RGB, RGB] }[] = [
  { at: 0, s: [[42, 30, 84], [140, 58, 122], [255, 146, 104]] },
  { at: 38, s: [[24, 20, 62], [84, 44, 112], [206, 98, 112]] },
  { at: 80, s: [[10, 12, 38], [30, 30, 80], [84, 62, 128]] },
  { at: 160, s: [[10, 12, 38], [30, 32, 84], [78, 66, 136]] },
  { at: 172, s: [[30, 32, 84], [120, 72, 140], [240, 142, 118]] },
  { at: 180, s: [[58, 66, 134], [206, 118, 150], [255, 200, 128]] },
];
function sky(t: number): [string, string, string] {
  let i = 0;
  while (i < SKY.length - 2 && SKY[i + 1]!.at <= t) i++;
  const a = SKY[i]!;
  const b = SKY[i + 1]!;
  const k = seg(t, a.at, b.at);
  const mix = (j: 0 | 1 | 2) => `rgb(${a.s[j].map((v, q) => Math.round(lerp(v, b.s[j][q]!, k))).join(',')})`;
  return [mix(0), mix(1), mix(2)];
}

function strips(c: Ctx, cv: HTMLCanvasElement, off: number, base: number) {
  const x = -mod(off, TW);
  c.drawImage(cv, x, base - TH, TW, TH);
  if (x + TW < W) c.drawImage(cv, x + TW - 0.5, base - TH, TW, TH);
}

/** Sky, moon or sun, clouds and three parallax skylines. `focus` 0..1 dims the city while a scene is being taught. */
export function drawBackdrop(c: Ctx, b: Backdrop, t: number, cam: number, focus: number, still: boolean) {
  const [s0, s1, s2] = sky(t);
  c.fillStyle = vgrad(c, 0, GROUND, s0, s1, s2);
  c.fillRect(0, 0, W, H);
  const night = Math.min(seg(t, 12, 70), 1 - seg(t, 166, 176));
  const drift = still ? 0 : t;

  for (let i = 0; i < 90; i++) {
    const x = mod(rnd(i) * W - cam * 0.015, W);
    const y = Math.pow(rnd(i + 200), 1.4) * 380;
    const tw = still ? 0.8 : 0.6 + 0.4 * Math.sin(t * (0.7 + rnd(i + 9) * 1.8) + i);
    const a = (0.12 + 0.88 * night) * tw * (1 - y / 520);
    if (a > 0.03) dot(c, x, y, 0.8 + rnd(i + 50) * 1.4, `rgba(255,250,240,${a})`);
  }
  const mk = seg(t, 10, 172);
  const mx = lerp(1130, 860, mk);
  const my = 190 - Math.sin(mk * Math.PI) * 78;
  fade(c, Math.min(seg(t, 4, 24), 1 - seg(t, 166, 174)), () => {
    glow(c, mx, my, 230, '190,180,255', 0.34);
    dot(c, mx, my, 42, '#f6eedd');
    dot(c, mx - 13, my - 9, 9, 'rgba(190,176,200,0.42)');
    dot(c, mx + 14, my + 11, 12, 'rgba(190,176,200,0.34)');
    dot(c, mx + 10, my - 18, 5, 'rgba(190,176,200,0.36)');
  });
  const dusk = 1 - seg(t, 0, 26);
  if (dusk > 0) { const y = 430 + t * 6; glow(c, 860, y, 430, '255,130,80', 0.55 * dusk); dot(c, 860, y, 62, `rgba(255,214,150,${dusk})`); }
  const dawn = seg(t, 170, 180);
  if (dawn > 0) { const y = 500 - dawn * 150; glow(c, 930, y, 520, '255,170,90', 0.6 * dawn); dot(c, 930, y, 66, `rgba(255,236,184,${clamp(dawn * 1.5)})`); }

  for (let i = 0; i < 7; i++) {
    const x = mod(rnd(i + 70) * 1800 - cam * 0.04 + drift * (2 + rnd(i) * 3), 1800) - 260;
    const y = 120 + rnd(i + 31) * 230;
    const s = 0.7 + rnd(i + 12);
    c.fillStyle = `rgba(255,190,205,${0.05 + 0.1 * (1 - night)})`;
    c.beginPath();
    c.ellipse(x, y, 150 * s, 13 * s, 0, 0, 7);
    c.ellipse(x + 45 * s, y - 11 * s, 78 * s, 13 * s, 0, 0, 7);
    c.ellipse(x - 60 * s, y + 7 * s, 90 * s, 9 * s, 0, 0, 7);
    c.fill();
  }
  if (!still) {
    const px = mod(t * 34, 1900) - 200;
    const py = 118 - px * 0.03;
    if (Math.sin(t * 5) > 0.4) glow(c, px, py, 16, '255,110,110', 0.9);
    dot(c, px, py, 1.8, '#ffe6e0');
    for (const s of [30.5, 72, 108, 149]) {
      const k = seg(t, s, s + 1);
      if (k > 0 && k < 1) for (let j = 0; j < 12; j++) dot(c, 250 + k * 420 - j * 9, 90 + k * 120 - j * 2.6, 2.2 - j * 0.15, `rgba(255,255,255,${Math.sin(k * 3.14) * (0.8 - j * 0.06)})`);
    }
  }

  fade(c, 0.85, () => strips(c, b.far, cam * 0.12 + drift * 2, GROUND));
  c.fillStyle = vgrad(c, 300, GROUND, 'rgba(120,70,140,0)', 'rgba(210,110,140,0.24)');
  c.fillRect(0, 300, W, 300);
  strips(c, b.mid, cam * 0.26 + drift * 4, GROUND);
  fade(c, 0.45 + 0.55 * night, () => strips(c, b.midLit, cam * 0.26 + drift * 4, GROUND));
  c.fillStyle = vgrad(c, 420, GROUND, 'rgba(90,60,140,0)', 'rgba(150,90,160,0.26)');
  c.fillRect(0, 420, W, 180);
  strips(c, b.near, cam * 0.48 + drift * 7, GROUND);
  fade(c, 0.35 + 0.65 * night, () => strips(c, b.nearLit, cam * 0.48 + drift * 7, GROUND));

  c.fillStyle = `rgba(16,12,44,${0.42 * focus})`;
  c.fillRect(0, 0, W, GROUND);
}

/** Wet street that mirrors everything already drawn above it, plus traffic. */
export function drawStreet(c: Ctx, t: number, cam: number, still: boolean) {
  const cv = c.canvas;
  const k = cv.height / H;
  c.fillStyle = '#17132f';
  c.fillRect(0, GROUND, W, H - GROUND);
  c.save();
  c.globalAlpha = 0.6;
  c.translate(0, GROUND);
  c.scale(1, -1);
  c.drawImage(cv, 0, (GROUND - 260) * k, cv.width, 260 * k, 0, -(H - GROUND), W, H - GROUND);
  c.restore();
  c.fillStyle = vgrad(c, GROUND, H, 'rgba(20,14,46,0.15)', 'rgba(9,7,26,0.82)', 'rgba(9,7,26,0.95)');
  c.fillRect(0, GROUND, W, H - GROUND);
  c.fillStyle = '#5a4a8a';
  c.fillRect(0, GROUND, W, 7);
  c.fillStyle = 'rgba(255,220,190,0.4)';
  c.fillRect(0, GROUND, W, 2);
  const cars: [number, number, string][] = [[92, 300, '#ff7d6b'], [-74, 900, '#66c7d9'], [128, 1500, '#ffc45c'], [-110, 1900, '#b58cff']];
  cars.forEach(([v, o, col], i) => {
    const x = mod((still ? 0 : v * t) + o - cam, 2100) - 260;
    const y = 636;
    const d = Math.sign(v);
    c.save();
    c.translate(x, y); c.scale(d, 1);
    const g = c.createLinearGradient(40, 0, 210, 0);
    g.addColorStop(0, 'rgba(255,236,170,0.5)'); g.addColorStop(1, 'rgba(255,236,170,0)');
    poly(c, [40, -14, 210, -24, 210, 8, 40, -6], g);
    rr(c, -44, -20, 88, 17, 7, col);
    rr(c, -26, -34, 50, 18, [11, 13, 0, 0], col);
    rr(c, -20, -30, 17, 11, 3, '#ffe9b8'); rr(c, 1, -30, 17, 11, 3, '#ffe9b8');
    dot(c, -25, -3, 7, '#0e0b24', '#8a80b8', 2.5); dot(c, 25, -3, 7, '#0e0b24', '#8a80b8', 2.5);
    dot(c, 42, -12, 3, '#fff6cf'); rr(c, -45, -15, 5, 6, 2, '#ff4d4d');
    c.restore();
    if (i < 3) glow(c, x + d * 44, y - 11, 34, '255,230,160', 0.55);
  });
}

/** Trees and street lamps that stand between two scenes and sweep past while the camera glides. */
export function drawBetween(c: Ctx, cam: number, gap: number, n: number) {
  for (let i = 0; i < n; i++) {
    const m = (i + 1) * gap - (gap - W) / 2 - cam;
    if (m < -400 || m > W + 400) continue;
    for (const dx of [-85, 95]) {
      const x = m + dx;
      rr(c, x - 6, 500, 12, 100, 4, '#2a1f45');
      dot(c, x, 470, 46, '#2f5a6b'); dot(c, x - 26, 494, 32, '#274b60'); dot(c, x + 28, 490, 34, '#3a6d78');
    }
    rr(c, m - 4, 330, 8, 270, 4, '#120e2b');
    rr(c, m - 4, 326, 56, 7, 4, '#120e2b');
    rr(c, m + 34, 330, 26, 12, [2, 2, 8, 8], '#ffe7a8');
    glow(c, m + 47, 344, 170, '255,200,110', 0.6);
    poly(c, [m + 36, 342, m + 58, 342, m + 130, GROUND, m - 36, GROUND], vgrad(c, 342, GROUND, 'rgba(255,214,130,0.26)', 'rgba(255,214,130,0.03)'));
  }
}
