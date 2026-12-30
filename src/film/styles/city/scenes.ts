import {
  back, C, clamp, comet, curve, dot, ease, fade, glow, GROUND, H, house, io, lerp, line, mod, out, panel, person, pill, poly, pop, quad, rich, rnd, rr, seg, txt, vgrad, W, win, zoom, type Ctx, type Pt,
} from './draw';
import { drawBackdrop, drawBetween, drawStreet, type Backdrop } from './backdrop';

const GAP = 1620;
interface Scene { at: number; title: string; end?: number; draw: (c: Ctx, t: number) => void }

/* ---------- 0 · hook ---------- */
function hook(c: Ctx, t: number) {
  fade(c, 1 - seg(t, 4.6, 5.4), () => {
    const s = 'DSA, the big picture';
    c.font = '800 104px ui-rounded, "SF Pro Rounded", system-ui, sans-serif';
    const full = c.measureText(s).width;
    [...s].forEach((ch, i) => {
      const k = out(seg(t, 0.1 + i * 0.045, 0.8 + i * 0.045));
      const x = 640 - full / 2 + c.measureText(s.slice(0, i)).width;
      fade(c, k, () => txt(c, ch, x, 236 + (1 - k) * 46, 104, { weight: 800, align: 'left', halo: true, color: i < 3 ? C.amber : C.white }));
    });
    fade(c, seg(t, 1.3, 2.2), () => txt(c, 'data structures + algorithms, told as a night in the city', 640, 332, 40, { weight: 600, color: '#ffe3cf', halo: true }));
  });

  const rise = out(seg(t, 4.9, 6.1));
  if (rise > 0) {
    const y = lerp(620, 118, rise);
    const x = 100;
    c.save();
    c.beginPath(); c.rect(-400, 0, 2000, GROUND); c.clip();
    glow(c, x + 145, y + 240, 380, '120,140,255', 0.4);
    rr(c, x, y, 290, 520, 40, '#0f0d28', '#d9d0ff', 5);
    rr(c, x + 14, y + 14, 262, 492, 28, vgrad(c, y, y + 500, '#3b2f7a', '#24204f'));
    rr(c, x + 105, y + 24, 80, 14, 7, '#0f0d28');
    c.restore();
    const rows: [number, string, string, string, string, string][] = [
      [6.2, 'Search', 'Find a contact', 'hash map', C.amber, '255,203,97'],
      [8.3, 'Undo', 'Take back a typo', 'stack', C.purple, '207,171,255'],
      [10.4, 'Route', 'Drive home fast', 'graph', C.mint, '114,242,182'],
    ];
    rows.forEach(([at, b, what, ds, col, rgb], i) => {
      const by = y + 64 + i * 134;
      const press = win(t, at, at + 0.5, 0.2);
      const on = seg(t, at, at + 0.3);
      zoom(c, x + 145, by + 54, 1 - press * 0.07, () => {
        rr(c, x + 34, by, 222, 108, 24, on > 0 ? col : '#4b4190');
        txt(c, b, x + 145, by + 56, 46, { weight: 800, color: on > 0 ? '#1c1440' : C.white });
      });
      const rk = seg(t, at, at + 0.9);
      if (rk > 0 && rk < 1) { c.beginPath(); c.arc(x + 145, by + 54, 30 + rk * 90, 0, 7); c.strokeStyle = `rgba(255,255,255,${0.7 * (1 - rk)})`; c.lineWidth = 5; c.stroke(); }
      const cy = 178 + i * 146;
      const p0: Pt = [x + 262, by + 54];
      const p1: Pt = [602, cy];
      const ct: Pt = [480, Math.min(by, cy) - 50];
      const k = ease(t, at + 0.2, at + 1.1);
      curve(c, p0, ct, p1, k, `rgba(${rgb},0.7)`, 5, false, [3, 15], -t * 30);
      comet(c, p0, ct, p1, k, rgb, 11);
      const loop = mod(t * 0.45 + i * 0.3, 1);
      if (t > at + 1.6) comet(c, p0, ct, p1, loop, rgb, 6);
      const p = pop(t, at + 0.95, 0.7);
      zoom(c, 900, cy, p, () => {
        glow(c, 900, cy, 330, rgb, 0.2);
        panel(c, 606, cy - 62, 594, 124, 26, col);
        txt(c, what, 640, cy - 24, 32, { align: 'left', weight: 600, color: C.dim });
        txt(c, ds, 640, cy + 22, 50, { align: 'left', weight: 800, color: col });
        icon(c, i, 1096, cy, col, t);
      });
    });
  }
}
function icon(c: Ctx, i: number, x: number, y: number, col: string, t: number) {
  if (i === 0) for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) { const h = a === 1 && b === 1; rr(c, x - 63 + a * 44, y - 40 + b * 42, 38, 36, 6, h ? col : 'rgba(255,255,255,0.1)', col, 3); }
  if (i === 1) for (let a = 0; a < 3; a++) rr(c, x - 60, y + 18 - a * 27 - (a === 2 ? 8 + 5 * Math.sin(t * 2.4) : 0), 120, 20, 10, a === 2 ? col : 'rgba(207,171,255,0.35)', col, 3);
  if (i === 2) {
    line(c, [x - 60, y + 28, x - 20, y - 26, x + 24, y + 16, x + 62, y - 28], col, 6);
    line(c, [x - 60, y + 28, x + 24, y + 16], 'rgba(114,242,182,0.35)', 5);
    for (const [a, b] of [[-60, 28], [-20, -26], [24, 16], [62, -28]] as const) dot(c, x + a, y + b, 10, C.ink, col, 5);
  }
}

/* ---------- 1 · RAM tower ---------- */
const BITS_A = [0, 1, 1, 0, 0, 0, 0, 1];
function ram(c: Ctx, t: number) {
  const cell = (n: number): Pt => [160 + (n % 4) * 112, 520 - Math.floor(n / 4) * 82];
  // tower
  rr(c, 92, 142, 460, 460, [16, 16, 0, 0], vgrad(c, 142, 600, '#5a4796', '#352a68'));
  rr(c, 78, 130, 488, 20, 8, '#7d68bd');
  rr(c, 552 - 26, 150, 26, 450, 0, 'rgba(12,8,40,0.22)');
  line(c, [322, 130, 322, 100], '#7d68bd', 5);
  glow(c, 322, 98, 34, '255,110,110', 0.5 + 0.4 * Math.sin(t * 3)); dot(c, 322, 98, 5, '#ff8080');
  const flood = seg(t, 35.4, 38.6);
  for (let n = 0; n < 20; n++) {
    const [x, y] = cell(n);
    const at = 15.6 + n * 0.17;
    const p = pop(t, at, 0.5);
    const flash = 1 - seg(t, at + 0.3, at + 1.9);
    const six = n === 6 ? win(t, 21.6, 28.4) : 0;
    const row = n >= 8 && n < 12 ? win(t, 28.5 + (n - 8) * 0.35, 35.6) : 0;
    const full = flood * 21 > (n * 7) % 20 + 0.6 ? 1 - seg(t, 40, 41) * 0.5 : 0;
    const lit = clamp(Math.max(flash * p, six, row, full));
    rr(c, x - 48, y - 32, 96, 64, 9, '#1f1945');
    if (lit > 0) glow(c, x, y, 105, row ? '190,140,255' : full ? '255,130,110' : '255,190,90', 0.4 * lit);
    fade(c, lit, () => rr(c, x - 48, y - 32, 96, 64, 9, row ? vgrad(c, y - 32, y + 32, '#e6d2ff', '#b98cff') : full && !six ? vgrad(c, y - 32, y + 32, '#ffc9b0', '#ff8f7d') : vgrad(c, y - 32, y + 32, '#fff0c0', '#ffb84f')));
    rr(c, x - 48, y - 32, 96, 64, 9, undefined, lit > 0.4 ? '#fff4e0' : '#8b78c9', 3);
    zoom(c, x, y, p, () => txt(c, `$${n}`, x, y + 1, 40, { mono: true, weight: 800, color: lit > 0.45 ? '#33174a' : C.purple }));
  }
  person(c, 612, GROUND, 0.75, '#e0565b', 0, { bag: true, face: -1, lantern: true });

  // right: explanation card before the zoom
  fade(c, win(t, 17.4, 21.6), () => {
    panel(c, 690, 210, 500, 230);
    txt(c, 'Flat number', 940, 262, 38, { color: C.dim, weight: 600 });
    txt(c, '$6', 772, 352, 84, { mono: true, color: C.purple, weight: 800 });
    txt(c, '=', 874, 352, 60, { color: C.white });
    txt(c, 'address', 1036, 352, 60, { color: C.purple, weight: 800 });
  });
  // one flat, eight switches
  fade(c, win(t, 21.9, 28.5), () => {
    const [x, y] = cell(6);
    poly(c, [x + 48, y - 32, 650, 150, 650, 480, x + 48, y + 32], 'rgba(255,206,110,0.13)');
    rr(c, 650, 150, 570, 330, 26, vgrad(c, 150, 480, '#4a356f', '#2a2150'), C.amber, 5);
    txt(c, 'Inside flat', 684, 196, 38, { align: 'left', weight: 700 });
    txt(c, '$6', 884, 196, 42, { align: 'left', mono: true, weight: 800, color: C.purple });
    BITS_A.forEach((b, i) => {
      const bx = 696 + i * 68;
      const at = 22.7 + i * 0.3;
      const on = b * seg(t, at, at + 0.2);
      line(c, [bx, 226, bx, 266], '#a897dd', 3);
      glow(c, bx, 286, 74, '255,205,100', 0.75 * on);
      rr(c, bx - 9, 260, 18, 14, 3, '#a897dd');
      dot(c, bx, 290, 21, on > 0.5 ? '#ffe08a' : '#463a78', on > 0.5 ? '#fff6d8' : '#8b78c9', 3);
      zoom(c, bx, 366, pop(t, at, 0.4), () => txt(c, String(b), bx, 366, 52, { mono: true, weight: 800, color: b ? C.amber : '#a79bd0' }));
    });
    fade(c, seg(t, 25.4, 26), () => rich(c, '8 bits = [p:1 byte] = the letter [a:a]', 935, 438, 38));
  });
  // one integer, four flats
  fade(c, win(t, 28.7, 35.5), () => {
    const [x, y] = cell(11);
    poly(c, [x + 48, y - 32, 650, 150, 650, 480, x + 48, y + 32], 'rgba(200,150,255,0.13)');
    panel(c, 650, 150, 570, 330, 26, C.purple);
    txt(c, 'One whole number:', 690, 206, 38, { align: 'left', weight: 600, color: C.dim });
    zoom(c, 1130, 206, pop(t, 29, 0.6), () => txt(c, '42', 1130, 206, 76, { mono: true, weight: 800, color: C.amber }));
    for (let i = 0; i < 4; i++) {
      const p = pop(t, 29.8 + i * 0.4, 0.5);
      const bx = 676 + i * 132;
      zoom(c, bx + 61, 310, p, () => {
        rr(c, bx, 262, 122, 74, 12, 'rgba(190,140,255,0.24)', C.purple, 3.5);
        for (let j = 0; j < 8; j++) {
          const on = i === 3 && ((42 >> (7 - j)) & 1) === 1;
          const dx = bx + 22 + (j % 4) * 26;
          const dy = 284 + Math.floor(j / 4) * 30;
          if (on) glow(c, dx, dy, 24, '255,205,100', 0.7);
          dot(c, dx, dy, 9, on ? '#ffe08a' : '#4a3d80');
        }
        txt(c, `$${8 + i}`, bx + 61, 366, 34, { mono: true, weight: 700, color: C.purple });
      });
    }
    fade(c, seg(t, 31.8, 32.5), () => rich(c, '4 bytes × 8 bits = [a:32 bits]', 935, 434, 42));
  });
  fade(c, seg(t, 35.6, 36.2), () => {
    panel(c, 650, 170, 570, 290, 26, C.coral);
    const n = Math.round(lerp(1, 40, flood));
    for (let i = 0; i < Math.min(12, Math.ceil(n / 3.4)); i++) rr(c, 690 + i * 36, 204 + (i % 2) * 5, 86, 44, [12, 12, 0, 0], i % 2 ? '#7a66bd' : '#9a86dc', '#2a2150', 3);
    rr(c, 680, 246, 510, 16, 6, '#d9cdfb');
    rich(c, `[c:${n}] browser tabs open`, 935, 316, 48, { weight: 800 });
    rr(c, 690, 370, 490, 44, 22, '#2a2150', '#8b78c9', 3);
    rr(c, 694, 374, 40 + 442 * flood, 36, 18, C.coral);
    txt(c, flood > 0.9 ? 'memory: full' : 'memory filling up', 935, 393, 29, { weight: 800, color: flood > 0.5 ? '#33123a' : C.white });
  });
}

/* ---------- 2 · array street ---------- */
const VAL = [5, 2, 9, 4, 7, 1, 8];
const hx = (i: number) => 160 + i * 160;
function street(c: Ctx, t: number) {
  rr(c, 60, 590, 1160, 12, 5, '#8672c4');
  const jumps: [number, number][] = [[51.5, 5], [57.2, 2], [60.6, 6]];
  VAL.forEach((v, i) => {
    const k = back(seg(t, 39.1 + i * 0.3, 39.9 + i * 0.3));
    let hot = 0;
    for (const [at, j] of jumps) if (j === i) hot = Math.max(hot, win(t, at + 1.5, at + 3.6, 0.3));
    c.save();
    c.beginPath(); c.rect(hx(i) - 100, 230, 200, 372); c.clip();
    c.translate(0, (1 - k) * 260);
    if (hot) glow(c, hx(i), 480, 230, '114,242,182', 0.5 * hot);
    house(c, hx(i), GROUND, 146, 176, i, String(v), 0.82 + 0.18 * Math.max(hot, 1 - seg(t, 41 + i * 0.32, 43 + i * 0.32)), 60);
    if (hot) rr(c, hx(i) - 45.3, 445, 90.5, 77.8, 8, undefined, `rgba(114,242,182,${hot})`, 6);
    fade(c, seg(t, 45 + i * 0.2, 45.5 + i * 0.2), () => {
      rr(c, hx(i) - 56, 542, 112, 46, 10, '#1d1740', C.purple, 3);
      txt(c, `$${100 + i * 4}`, hx(i), 566, 37, { mono: true, weight: 800, color: C.purple });
    });
    c.restore();
    zoom(c, hx(i), 312, pop(t, 43 + i * 0.15), () => txt(c, String(i), hx(i), 316, 50, { mono: true, weight: 800, color: hot ? C.mint : C.blue, halo: true }));
  });
  // evenly spaced hops
  for (let i = 0; i < 6; i++) fade(c, 1 - seg(t, 50.8, 51.4), () => {
    const k = ease(t, 46.6 + i * 0.35, 47.2 + i * 0.35);
    curve(c, [hx(i) + 22, 282], [hx(i) + 80, 214], [hx(i + 1) - 22, 282], k, C.purple, 5, true);
    fade(c, seg(k, 0.6, 1), () => txt(c, '+4', hx(i) + 80, 214, 38, { mono: true, weight: 800, color: C.purple, halo: true }));
  });
  fade(c, win(t, 43.2, 46.6), () => rich(c, '[b:index] on the roof, [a:value] in the window', 640, 190, 42, { halo: true }));
  // formula + jump
  fade(c, seg(t, 51.2, 51.8), () => {
    panel(c, 170, 108, 720, 128, 24);
    rich(c, '[p:address] = start + [b:i] × size', 530, 146, 38, { mono: true });
    for (const [at, j] of jumps) {
      const next = jumps.find((q) => q[0] > at)?.[0] ?? 99;
      fade(c, Math.min(seg(t, at + 0.3, at + 0.8), 1 - seg(t, next - 0.2, next + 0.1)), () => rich(c, `[p:$${100 + j * 4}] = 100 + [b:${j}] × 4`, 530, 200, 42, { mono: true, weight: 800 }));
    }
  });
  for (const [at, j] of jumps) {
    const p0: Pt = [24, 290];
    const p1: Pt = [hx(j), 284];
    const ct: Pt = [lerp(24, hx(j), 0.5), 226];
    const k = ease(t, at + 0.8, at + 1.55);
    fade(c, 1 - seg(t, at + 3, at + 3.5), () => curve(c, p0, ct, p1, k, C.mint, 6, true));
    comet(c, p0, ct, p1, k, '114,242,182', 13);
  }
  zoom(c, 1060, 172, pop(t, 54.4, 0.8), () => {
    glow(c, 1060, 172, 170, '114,242,182', 0.3);
    panel(c, 950, 108, 220, 128, 24, C.mint);
    txt(c, 'O(1)', 1060, 158, 72, { weight: 800, color: C.mint });
    txt(c, 'one jump', 1060, 212, 30, { weight: 700, color: C.dim });
  });
}

/* ---------- 3 · growing street ---------- */
const NAMES = ['A', 'B', 'C', 'D', 'E'];
function grow(c: Ctx, t: number) {
  const X = (i: number) => 160 + i * 137;
  const U = 318;
  const L = 566;
  const lot = (x: number, y: number, k: number) => zoom(c, x, y, k, () => {
    rr(c, x - 58, y - 86, 116, 86, 12, 'rgba(255,255,255,0.05)');
    c.save(); c.setLineDash([9, 9]); rr(c, x - 58, y - 86, 116, 86, 12, undefined, 'rgba(255,255,255,0.4)', 3); c.restore();
  });
  const road = (x: number, y: number, w: number) => { if (w < 8) return; rr(c, x, y, w, 22, 9, '#7b68b8'); rr(c, x, y + 14, w, 10, 5, '#4a3b80'); };
  fade(c, 1 - seg(t, 79.4, 80.2), () => {
    fade(c, 1 - 0.65 * seg(t, 77, 77.8), () => {
      road(90, U, 552);
      for (let i = 0; i < 4; i++) lot(X(i), U, pop(t, 65 + i * 0.12));
    });
    const ext = ease(t, 71, 72.2);
    road(90, L, 1100 * ext);
    for (let i = 0; i < 8; i++) lot(X(i), L, pop(t, 71.3 + i * 0.12));
    for (let i = 0; i < 5; i++) {
      if (i < 4) {
        const p = pop(t, 66 + i * 0.75);
        const m = io(seg(t, 73 + i * 0.95, 74 + i * 0.95));
        const a: Pt = [X(i), U];
        const b: Pt = [X(i), L];
        const q = quad(a, [X(i) + 160, (U + L) / 2 - 60], b, m);
        if (m > 0) fade(c, 0.3 * (1 - seg(t, 77, 78)), () => house(c, a[0], a[1], 104, 104, i, NAMES[i]!, 0, 44));
        if (m > 0 && m < 1) glow(c, q[0], q[1] - 50, 130, '255,200,110', 0.5);
        zoom(c, q[0], q[1], p, () => house(c, q[0], q[1], 104, 104, i, NAMES[i]!, 1, 44));
      } else {
        const m = io(seg(t, 77.2, 78.2));
        const wob = t < 71 && t > 69.8 ? Math.sin((t - 69.8) * 24) * 7 * (1 - seg(t, 69.8, 71)) : 0;
        const q = quad([X(4) + 50 + wob, U], [X(4) + 170, 400], [X(4), L], m);
        zoom(c, q[0], q[1], pop(t, 69), () => house(c, q[0], q[1], 104, 104, i, 'E', 1, 44));
      }
    }
    fade(c, win(t, 69.7, 73.2, 0.3), () => pill(c, 'Street is full!', 1060, 268, 44, C.coral));
    fade(c, win(t, 73.2, 77.3, 0.3), () => rich(c, `copied [a:${clamp(Math.floor((t - 73) / 0.95), 0, 4)}] of 4`, 1010, 268, 46, { halo: true, weight: 800 }));
    fade(c, seg(t, 77.9, 78.4), () => pill(c, 'Room to grow', 1010, 268, 44, C.mint));
    const len = t < 78.2 ? clamp(Math.floor((t - 66.2) / 0.75) + 1, 0, 4) : 5;
    const cap = t < 72.2 ? 4 : 8;
    panel(c, 826, 108, 400, 86, 22);
    rich(c, `length [a:${len}]   capacity [m:${cap}]`, 1026, 153, 38);
  });
  // the cost of every push, drawn as a skyline
  fade(c, seg(t, 79.9, 80.6), () => {
    const u = 21;
    line(c, [80, 572, 1200, 572], '#f3ecff', 4);
    for (let i = 0; i < 32; i++) {
      const copy = i === 4 || i === 8 || i === 16;
      const cost = copy ? i + 1 : 1;
      const k = back(seg(t, 80.4 + i * 0.12, 81 + i * 0.12));
      if (k <= 0) continue;
      const x = 88 + i * 34.7;
      const h = cost * u * k;
      if (copy) {
        glow(c, x + 14, 572 - h / 2, 130, '255,120,110', 0.25);
        rr(c, x, 572 - h, 28, h, [6, 6, 0, 0], vgrad(c, 572 - h, 572, '#ff9a88', '#8c3f58'));
        for (let j = 0; j < cost - 1; j++) { rr(c, x + 5, 572 - h + 10 + j * u, 7, 9, 1, '#ffe2a6'); rr(c, x + 16, 572 - h + 10 + j * u, 7, 9, 1, rnd(i + j) > 0.4 ? '#ffe2a6' : '#7a3850'); }
        txt(c, String(cost), x + 14, 572 - h - 26, 42, { mono: true, weight: 800, color: C.coral, halo: true });
      } else rr(c, x, 572 - h, 28, h, 5, C.mint);
    }
    const ak = ease(t, 85.2, 86.4);
    line(c, [80, 572 - 1.9 * u, 80 + 1120 * ak, 572 - 1.9 * u], C.amber, 5);
    txt(c, 'Cost of every push', 90, 152, 52, { align: 'left', weight: 800, halo: true });
    fade(c, seg(t, 81.4, 82), () => rich(c, '[m:cheap], cheap… then a [c:big copy]', 90, 212, 36, { align: 'left', halo: true, weight: 600, maxW: 490 }));
    fade(c, seg(t, 85.4, 86.1), () => {
      panel(c, 740, 240, 460, 226, 26, C.mint);
      txt(c, 'O(1)', 862, 312, 92, { weight: 800, color: C.mint });
      txt(c, 'amortized', 1074, 322, 40, { weight: 700, color: C.mint });
      rich(c, '60 writes ÷ 32 pushes', 970, 390, 34, { weight: 600, color: C.dim });
      rich(c, '[a:≈ 1.9 each]', 970, 432, 36, { weight: 800 });
    });
  });
}

/* ---------- 4 · scavenger hunt ---------- */
const HUNT: { x: number; y: number; v: string; a: number }[] = [
  { x: 330, y: 350, v: '3', a: 24 }, { x: 545, y: 480, v: '8', a: 88 }, { x: 750, y: 358, v: '1', a: 12 }, { x: 955, y: 490, v: '6', a: 60 }, { x: 1160, y: 365, v: '4', a: 40 },
];
const NEW = { x: 118, y: 480, v: '7', a: 72 };
function hunt(c: Ctx, t: number) {
  const link = (a: { x: number; y: number }, b: { x: number; y: number }): [Pt, Pt, Pt] => [[a.x + 62, a.y - 62], [(a.x + b.x) / 2, Math.min(a.y, b.y) - 150], [b.x - 40, b.y - 128]];
  const node = (n: typeof NEW, i: number, at: number, next: string, hot: number) => {
    const k = out(seg(t, at, at + 0.8));
    c.save();
    c.beginPath(); c.rect(n.x - 130, 100, 260, 502); c.clip();
    c.translate(0, (1 - k) * 420);
    rr(c, n.x - 76, n.y, 152, 620 - n.y, [8, 8, 0, 0], vgrad(c, n.y, 600, '#4d3f88', '#2c245a'));
    rr(c, n.x - 84, n.y - 4, 168, 13, 5, '#8a76cc');
    if (hot) glow(c, n.x, n.y - 60, 190, '255,200,110', 0.5 * hot);
    house(c, n.x, n.y - 3, 122, 112, i + 1, n.v, 0.8 + 0.2 * hot, 50);
    c.restore();
    fade(c, seg(t, at + 0.7, at + 1.2), () => {
      txt(c, `$${n.a}`, n.x, n.y + 34, 40, { mono: true, weight: 800, color: C.purple });
      zoom(c, n.x, n.y + 82, pop(t, at + 1.1), () => {
        rr(c, n.x - 68, n.y + 58, 136, 48, 7, next === 'end' ? '#d9cdfb' : '#ffe08a');
        txt(c, next === 'end' ? 'end' : `→ $${next}`, n.x, n.y + 83, 36, { mono: true, weight: 800, color: '#33174a' });
      });
    });
  };
  const t0 = 97.4;
  const st = 1.95;
  const pos = clamp((t - t0) / st, 0, 4);
  const at = Math.floor(pos);
  const fr = io(clamp((pos - at) / 0.72));
  HUNT.forEach((n, i) => {
    const hot = t > t0 - 0.3 ? Math.max(0, 1 - Math.abs(pos - i) * 1.6) * (1 - seg(t, 107.4, 108)) : 0;
    node(n, i, 88.9 + i * 0.4, i < 4 ? String(HUNT[i + 1]!.a) : 'end', hot);
  });
  for (let i = 0; i < 4; i++) {
    const [a, q, b] = link(HUNT[i]!, HUNT[i + 1]!);
    const k = ease(t, 93 + i * 0.8, 93.8 + i * 0.8);
    const past = t > t0 + (i + 0.7) * st;
    curve(c, a, q, b, k, past ? C.amber : 'rgba(255,224,170,0.75)', past ? 7 : 5, true);
    comet(c, a, q, b, k, '255,220,140', 8);
    if (k === 1) comet(c, a, q, b, mod(t * 0.4 + i * 0.25, 1), '255,220,140', 4);
  }
  // the courier walks the chain
  fade(c, win(t, 96.6, 108.2), () => {
    const a = HUNT[Math.min(at, 4)]!;
    const b = HUNT[Math.min(at + 1, 4)]!;
    const [p, q, r] = link(a, b);
    const stand = (n: { x: number; y: number }): Pt => [n.x - 40, n.y - 124];
    const s = stand(a);
    const xy = at >= 4 ? s : quad([lerp(s[0], p[0], Math.min(1, fr * 4)), lerp(s[1], p[1], Math.min(1, fr * 4))], q, r, fr);
    person(c, xy[0], xy[1] + 4, 0.62, '#e0565b', fr > 0 && fr < 1 ? t * 11 : 0, { bag: true, lantern: true });
  });
  fade(c, win(t, 97.2, 108), () => {
    const n = clamp(Math.floor((t - t0) / st + 0.28), 0, 4);
    panel(c, 60, 104, 330, 74, 20, C.coral);
    rich(c, `links walked: [c:${n}]`, 225, 143, 40);
  });
  fade(c, win(t, 104.4, 108.2), () => pill(c, 'reach item n: O(n)', 740, 142, 42, C.coral));
  // insert at the front
  if (t > 108) {
    node(NEW, 5, 108.3, '24', win(t, 109, 114, 0.6));
    const f = HUNT[0]!;
    const k = ease(t, 109.9, 110.8);
    curve(c, [NEW.x + 62, NEW.y - 70], [NEW.x + 60, 280], [f.x - 66, f.y - 50], k, C.mint, 7, true);
    comet(c, [NEW.x + 62, NEW.y - 70], [NEW.x + 60, 280], [f.x - 66, f.y - 50], k, '114,242,182', 10);
    fade(c, seg(t, 110.8, 111.4), () => pill(c, 'add at the front: O(1)', 640, 142, 46, C.mint));
  }
}

/* ---------- 5a · stack of plates ---------- */
const ACTS: [string, string, string][] = [['type "Hello"', '#8cc4ff', '#5b8fd6'], ['make it bold', '#ffcb61', '#d99a35'], ['add a photo', '#ff9f8d', '#d8685f']];
function stack(c: Ctx, t: number) {
  // diner
  rr(c, 90, 160, 600, 442, [18, 18, 0, 0], vgrad(c, 160, 600, '#7a4a80', '#472c60'));
  rr(c, 126, 250, 528, 300, 12, vgrad(c, 250, 550, '#ffdf9c', '#f0a45e'));
  glow(c, 390, 400, 430, '255,190,100', 0.3);
  rr(c, 126, 250, 528, 300, 12, undefined, '#fff0d8', 6);
  for (let i = 0; i < 10; i++) rr(c, 74 + i * 63.2, 196, 63.4, 56, [0, 0, 26, 26], i % 2 ? '#fff3e2' : '#e8606a');
  rr(c, 70, 184, 640, 20, 8, '#5a2f5e');
  for (const x of [236, 544]) { line(c, [x, 250, x, 282], '#6b3c46', 4); poly(c, [x - 28, 304, x - 12, 280, x + 12, 280, x + 28, 304], '#6b3c46'); glow(c, x, 308, 70, '255,240,190', 0.6); }
  rr(c, 108, 536, 564, 66, 8, '#5b3150'); rr(c, 96, 526, 588, 18, 7, '#9a5f74');
  const push = [116.6, 118.1, 119.6];
  const popAt = [0, 123.3, 121.8];
  let count = 0;
  ACTS.forEach(([s, c1, c2], i) => {
    const k = back(seg(t, push[i]!, push[i]! + 0.6));
    const o = i ? io(seg(t, popAt[i]!, popAt[i]! + 0.7)) : 0;
    if (t > push[i]! + 0.3 && !(i && t > popAt[i]! + 0.35)) count++;
    if (t < push[i]! || o >= 1) return;
    const y = 492 - i * 60 - (1 - k) * 190 - o * 60;
    const x = 390 + o * 360;
    fade(c, Math.min(1, seg(t, push[i]!, push[i]! + 0.25), 1 - seg(o, 0.75, 1)), () => {
      c.save(); c.translate(x, y); c.rotate(o * 0.25); c.translate(-x, -y);
      c.beginPath(); c.ellipse(x, y + 29, 176, 9, 0, 0, 7); c.fillStyle = 'rgba(60,20,40,0.35)'; c.fill();
      rr(c, x - 196, y - 25, 392, 52, [12, 12, 30, 30], vgrad(c, y - 25, y + 27, c1, c2));
      rr(c, x - 196, y - 25, 392, 9, 5, 'rgba(255,255,255,0.45)');
      txt(c, s, x, y + 5, 36, { weight: 800, color: '#2d1640' });
      c.restore();
    });
  });
  fade(c, seg(t, 117.2, 117.8), () => {
    const y = 492 - Math.max(0, count - 1) * 60;
    line(c, [650, y, 610, y], C.white, 6); line(c, [624, y - 12, 608, y, 624, y + 12], C.white, 6);
    pill(c, 'top', 712, y, 36, C.mint);
  });
  // the document those actions build
  const has = (i: number) => seg(t, push[i]! + 0.45, push[i]! + 0.75) * (i ? 1 - seg(t, popAt[i]! + 0.1, popAt[i]! + 0.4) : 1);
  rr(c, 830, 128, 370, 296, 20, '#fbf6ff');
  rr(c, 830, 128, 370, 46, [20, 20, 0, 0], '#cbbcf0');
  for (let i = 0; i < 3; i++) dot(c, 856 + i * 24, 151, 7, ['#ff7d6b', '#ffcb61', '#4fd59a'][i]!);
  fade(c, has(0), () => { txt(c, 'Hello', 860, 222, 58, { align: 'left', weight: has(1) > 0.5 ? 900 : 300, color: '#2a1d4a' }); });
  if (has(1) > 0.5) rr(c, 860, 254, 142, 6, 3, '#ffb84f');
  if (mod(t, 1) < 0.55) rr(c, has(0) > 0.5 ? 1010 : 860, 196, 5, 50, 2, '#7a66bd');
  zoom(c, 1015, 338, has(2), () => {
    rr(c, 860, 276, 310, 126, 12, vgrad(c, 276, 402, '#6a7fe0', '#ff9f7a'));
    dot(c, 1098, 326, 20, '#ffe9a8'); poly(c, [860, 390, 940, 316, 1010, 384, 1060, 346, 1170, 398, 1170, 402, 860, 402], '#3b2a6b');
  });
  const press = Math.max(win(t, 121.6, 122.1, 0.15), win(t, 123.1, 123.6, 0.15));
  fade(c, seg(t, 120.6, 121.2), () => {
    if (press) glow(c, 1015, 500, 230, '207,171,255', 0.5 * press);
    for (const [s, x, w] of [['Ctrl', 860, 160], ['Z', 1070, 100]] as const) {
      rr(c, x, 462, w, 88, 18, '#6a57a8'); rr(c, x, 452 + press * 9, w, 84, 18, press > 0.4 ? C.purple : '#e9e0ff');
      txt(c, s, x + w / 2, 496 + press * 9, 46, { weight: 800, color: '#2a1d4a' });
    }
    txt(c, '+', 1045, 496, 44, { weight: 800 });
  });
}

/* ---------- 5b · bus queue ---------- */
const COATS = ['#ff8f7d', '#ffcb61', '#6fd6c0', '#8cb4ff', '#d59cff', '#ff9fc4'];
const HAIR = ['#2c1d3f', '#6b3a2a', '#1d1a2e', '#a3552f', '#40284a', '#2c1d3f'];
const SKIN = ['#f1b994', '#c98a62', '#8d5a3c', '#f3c9a5', '#a86f4c', '#e2a57c'];
function queue(c: Ctx, t: number) {
  // bus
  const bx = 40 - ease(t, 132.7, 136) * 700 + (1 - out(seg(t, 124.2, 125.6))) * -500;
  glow(c, bx + 200, 440, 330, '255,200,120', 0.25);
  rr(c, bx, 300, 420, 270, [34, 26, 14, 14], vgrad(c, 300, 570, '#ff8a5c', '#c94f5f'));
  rr(c, bx, 470, 420, 14, 0, '#ffe3b0');
  for (let i = 0; i < 3; i++) rr(c, bx + 26 + i * 90, 340, 78, 96, 10, vgrad(c, 340, 436, '#fff2c8', '#ffcb74'));
  rr(c, bx + 306, 336, 92, 220, 10, '#5a2648'); rr(c, bx + 314, 344, 76, 204, 6, vgrad(c, 344, 548, '#fff2c8', '#e8a35c'));
  rr(c, bx + 40, 312, 220, 22, 6, '#2a1d4a');
  for (const x of [84, 262]) { dot(c, bx + x, 572, 34, '#1a1433', '#8f80bd', 6); dot(c, bx + x, 572, 11, '#b8abdf'); }
  const board = [127.4, 129.1, 130.8];
  const done = board.reduce((n, b) => n + io(seg(t, b, b + 1)), 0);
  // shelter
  rr(c, 520, 262, 500, 16, 8, '#8a76cc'); rr(c, 534, 278, 10, 324, 0, '#5d4d9a'); rr(c, 996, 278, 10, 324, 0, '#5d4d9a');
  rr(c, 544, 278, 452, 320, 0, 'rgba(160,200,255,0.08)');
  for (let i = 0; i < 6; i++) {
    const gone = i < 3 ? io(seg(t, board[i]!, board[i]! + 1)) : 0;
    const late = i > 3 ? 1 - out(seg(t, i === 4 ? 127.6 : 129.6, i === 4 ? 129 : 131.2)) : 1 - out(seg(t, 124.3 + i * 0.25, 125.6 + i * 0.25));
    const slot = 590 + (i - Math.min(done, i)) * 145;
    const x = i < 3 && gone > 0 ? lerp(590, bx + 352, gone) : slot + late * 700;
    const moving = gone > 0 || late > 0.01 || (done % 1 > 0.02 && done % 1 < 0.98);
    if (gone >= 1) {
      if (t < 140) { const wx = bx + 65 + i * 90; dot(c, wx, 392, 19, SKIN[i]!); rr(c, wx - 24, 408, 48, 28, [16, 16, 0, 0], COATS[i]!); }
      continue;
    }
    fade(c, 1 - seg(gone, 0.85, 1), () => {
      person(c, x, GROUND, 1.25, COATS[i]!, moving ? t * 9 : 0, { face: -1, hair: HAIR[i], skin: SKIN[i] });
      rr(c, x - 30, 344, 60, 54, 16, C.glass, COATS[i]!, 3.5);
      txt(c, String(i + 1), x, 373, 42, { mono: true, weight: 800, color: COATS[i]! });
    });
  }
  fade(c, seg(t, 126.2, 126.8), () => { pill(c, 'front: leaves first', 660, 216, 38, C.mint); pill(c, 'back: joins here', 1066, 216, 38, C.blue); });
  fade(c, seg(t, 129.6, 130.2), () => rich(c, 'print jobs · food orders · songs up next', 490, 140, 40, { halo: true, color: '#ffe3cf', weight: 700 }));
}

/* ---------- 6 · sorting wall ---------- */
const slotAt = (i: number): Pt => [790 + (i % 4) * 124, 232 + Math.floor(i / 4) * 192];
const MAIL: Record<string, { sum: string; total: number; slot: number; v: string }> = {
  alice: { sum: '1+12+9+3+5', total: 30, slot: 6, v: '1' },
  brad: { sum: '2+18+1+4', total: 25, slot: 1, v: '2' },
  maya: { sum: '13+1+25+1', total: 40, slot: 0, v: '3' },
};
function post(c: Ctx, t: number) {
  // sorting wall
  rr(c, 716, 118, 520, 484, [18, 18, 0, 0], vgrad(c, 118, 600, '#96603f', '#573246'));
  rr(c, 700, 106, 552, 20, 8, '#c98a58');
  const runs: [string, number, number][] = [['alice', 136, 6], ['brad', 142, 2.7], ['maya', 144.6, 2.7]];
  const look = seg(t, 147.6, 148.1) * (1 - seg(t, 154, 154.6));
  const found = win(t, 150.4, 154.6);
  for (let i = 0; i < 8; i++) {
    const [x, y] = slotAt(i);
    const mail = runs.find(([k]) => MAIL[k]!.slot === i);
    const inn = mail ? seg(t, mail[1] + mail[2] * 0.96, mail[1] + mail[2]) : 0;
    const hit = mail ? win(t, mail[1] + mail[2] * 0.75, mail[1] + mail[2] + 0.9, 0.3) : 0;
    const hot = Math.max(hit, i === 6 ? found : 0);
    fade(c, 1 - (i === 6 ? 0 : 0.55 * found), () => {
      if (hot) glow(c, x, y, 170, '114,242,182', 0.5 * hot);
      rr(c, x - 56, y - 84, 112, 168, 10, vgrad(c, y - 84, y + 84, '#22183a', '#3b2547'), hot > 0.4 ? C.mint : '#e0a46c', hot > 0.4 ? 6 : 4);
      txt(c, String(i), x, y - 56, 40, { mono: true, weight: 800, color: hot > 0.4 ? C.mint : C.blue });
      if (mail) fade(c, inn, () => {
        rr(c, x - 48, y - 28, 96, 100, 8, '#fff3dc');
        txt(c, mail[0], x, y - 4, 29, { mono: true, weight: 800, color: '#4a2a5a' });
        txt(c, MAIL[mail[0]]!.v, x, y + 42, 46, { mono: true, weight: 800, color: '#c8641e' });
      });
    });
  }
  // stamping machine = hash function
  const busy = runs.some(([, a, d]) => t > a + d * 0.24 && t < a + d * 0.74) || (t > 148.7 && t < 149.7);
  const shake = busy ? Math.sin(t * 40) * 2 : 0;
  c.save(); c.translate(shake, 0);
  rr(c, 316, 560, 40, 42, 0, '#2a2150'); rr(c, 544, 560, 40, 42, 0, '#2a2150');
  if (busy) glow(c, 450, 340, 300, '207,171,255', 0.35);
  rr(c, 286, 226, 328, 340, 28, vgrad(c, 226, 566, '#7a63c4', '#43357e'), '#cdbcff', 4);
  rr(c, 262, 292, 34, 90, 8, '#2a2150', '#cdbcff', 3); rr(c, 604, 292, 34, 90, 8, '#2a2150', '#cdbcff', 3);
  const gear = (x: number, y: number, r: number, a: number, col: string) => {
    c.save(); c.translate(x, y); c.rotate(a);
    for (let i = 0; i < 8; i++) { c.rotate(Math.PI / 4); rr(c, -r * 0.17, -r * 1.24, r * 0.34, r * 0.5, 3, col); }
    dot(c, 0, 0, r, col); dot(c, 0, 0, r * 0.42, '#3a2d72'); c.restore();
  };
  gear(386, 210, 38, t * 1.4, '#ffcb61'); gear(464, 196, 28, -t * 1.9, '#ff9f8d'); gear(524, 214, 24, t * 2.2, '#72f2b6');
  rr(c, 286, 226, 328, 60, [28, 28, 0, 0], '#8c75d8');
  txt(c, 'hash function', 450, 258, 41, { weight: 800 });
  rr(c, 316, 304, 268, 226, 16, '#17122f', '#a994ee', 3);
  const show = (key: string, a: number, d: number) => {
    const m = MAIL[key]!;
    fade(c, win(t, a + d * 0.24, a + d + 0.15, 0.2), () => {
      txt(c, `"${key}"`, 450, 338, 38, { mono: true, weight: 800, color: C.amber });
      fade(c, seg(t, a + d * 0.34, a + d * 0.42), () => rich(c, m.sum, 450, 384, 34, { mono: true, color: C.dim, maxW: 246 }));
      fade(c, seg(t, a + d * 0.46, a + d * 0.54), () => rich(c, `= ${m.total}`, 450, 426, 38, { mono: true, weight: 800 }));
      fade(c, seg(t, a + d * 0.58, a + d * 0.68), () => rich(c, `% 8 → [m:${m.slot}]`, 450, 490, 52, { mono: true, weight: 800 }));
    });
  };
  for (const [k, a, d] of runs) show(k, a, d);
  show('alice', 147.7, 3);
  fade(c, seg(t, 151, 151.4), () => { txt(c, 'O(1)', 450, 392, 88, { weight: 800, color: C.mint }); txt(c, 'on average', 450, 474, 38, { weight: 700, color: C.dim }); });
  c.restore();
  // letters travelling
  const letter = (x: number, y: number, key: string, s: number, ask: boolean) => zoom(c, x, y, s, () => {
    rr(c, x - 84, y - 48, 168, 100, 10, ask ? '#d9ffe9' : '#fff3dc', ask ? '#46c98e' : '#e2b878', 4);
    line(c, [x - 80, y - 43, x, y + 2, x + 80, y - 43], ask ? '#8fe3bd' : '#ecc998', 4);
    txt(c, key, x, y + 24, 44, { mono: true, weight: 800, color: '#4a2a5a' });
  });
  const trip = (key: string, a: number, d: number, ask: boolean) => {
    if (t < a || t > a + d) return;
    const k = (t - a) / d;
    if (k < 0.26) {
      const p = out(seg(k, 0, 0.13));
      const q = io(seg(k, 0.17, 0.26));
      letter(lerp(lerp(-120, 140, p), 280, q), 337, key, 1 - q * 0.75, ask);
    } else if (k > 0.7) {
      const e = slotAt(MAIL[key]!.slot);
      const p0: Pt = [630, 337];
      const ct: Pt = [700, e[1] - 150];
      const m = ease(k, 0.72, 0.97);
      curve(c, p0, ct, e, m, 'rgba(114,242,182,0.8)', 6);
      comet(c, p0, ct, e, m, '114,242,182', 11);
      const q = quad(p0, ct, e, m);
      letter(q[0], q[1], key, 0.42, ask);
    }
  };
  for (const [k, a, d] of runs) trip(k, a, d, false);
  trip('alice', 147.7, 3, true);
  fade(c, look, () => pill(c, 'log in', 140, 246, 42, C.mint));
  person(c, 130, GROUND, 1.05, '#e0565b', 0, { bag: true });
}

/* ---------- 7 · district tree ---------- */
const TREE: { x: number; y: number; n: string; p: number; d: number }[] = [
  { x: 640, y: 196, n: 'City', p: -1, d: 0 }, { x: 370, y: 346, n: 'North', p: 0, d: 1 }, { x: 910, y: 346, n: 'South', p: 0, d: 1 },
  { x: 230, y: 500, n: 'Park', p: 1, d: 2 }, { x: 510, y: 500, n: 'Mill', p: 1, d: 2 }, { x: 770, y: 500, n: 'Dock', p: 2, d: 2 }, { x: 1050, y: 500, n: 'Lake', p: 2, d: 2 },
];
const DFS = [0, 1, 3, 4, 2, 5, 6];
function tree(c: Ctx, t: number) {
  const isB = t >= 160;
  TREE.forEach((n) => {
    if (n.p < 0) return;
    const p = TREE[n.p]!;
    const k = ease(t, 154.7 + n.d * 0.5, 155.4 + n.d * 0.5);
    if (k <= 0) return;
    const e: Pt = [lerp(p.x, n.x, k), lerp(p.y, n.y, k)];
    line(c, [p.x, p.y, ...e], '#5f4fa0', 20);
    line(c, [p.x, p.y, ...e], 'rgba(255,226,160,0.8)', 3.5, [14, 14], -t * 22);
  });
  TREE.forEach((n, i) => {
    const order = isB ? i : DFS.indexOf(i);
    const at = isB ? 160.3 + n.d * 0.62 + (i % 2) * 0.05 : 157 + order * 0.38;
    const on = pop(t, at, 0.4) * (isB ? 1 : 1 - seg(t, 159.8, 160));
    const col = isB ? C.blue : C.amber;
    zoom(c, n.x, n.y, pop(t, 154.4 + n.d * 0.5, 0.6), () => {
      if (on > 0) glow(c, n.x, n.y, 150, isB ? '146,200,255' : '255,203,97', 0.5 * clamp(on));
      dot(c, n.x, n.y, 54, '#2a2258', '#cdbcff', 5);
      fade(c, 1 - clamp(on), () => {
        const g = '#cdbcff';
        rr(c, n.x - 28, n.y - 6, 16, 30, 2, g); rr(c, n.x - 9, n.y - 28, 18, 52, 2, g); rr(c, n.x + 12, n.y - 14, 16, 38, 2, g);
      });
      zoom(c, n.x, n.y, clamp(on, 0, 1.2), () => { dot(c, n.x, n.y, 52, col); txt(c, String(order + 1), n.x, n.y + 3, 62, { mono: true, weight: 800, color: '#2a1840' }); });
      txt(c, n.n, n.x, n.y + 80, 38, { weight: 800, halo: true });
    });
  });
  fade(c, win(t, 156.8, 160, 0.25), () => { pill(c, 'depth-first', 1060, 146, 44, C.amber); txt(c, 'go deep, then turn back', 1040, 212, 34, { halo: true, color: C.dim }); });
  fade(c, seg(t, 160, 160.3), () => { pill(c, 'breadth-first', 1060, 146, 44, C.blue); txt(c, 'level by level', 1060, 212, 34, { halo: true, color: C.dim }); });
  fade(c, win(t, 155.6, 170), () => { rr(c, 80, 132, 70, 50, 8, '#ffcb61'); rr(c, 80, 122, 34, 20, 6, '#ffcb61'); txt(c, 'like folders', 166, 160, 38, { align: 'left', halo: true, weight: 700 }); });
}

/* ---------- 8 · subway graph ---------- */
const ST: Record<string, { p: Pt; d: number }> = {
  A: { p: [190, 420], d: 0 }, B: { p: [370, 230], d: 1 }, C: { p: [420, 480], d: 1 }, D: { p: [640, 230], d: 2 },
  E: { p: [690, 420], d: 2 }, F: { p: [900, 500], d: 3 }, G: { p: [900, 230], d: 3 }, H: { p: [1090, 350], d: 3 },
};
const RAILS: [string, string, string][] = [
  ['A', 'B', '#ff7d7d'], ['B', 'D', '#ff7d7d'], ['D', 'G', '#ff7d7d'], ['G', 'H', '#ff7d7d'],
  ['A', 'C', '#7db4ff'], ['C', 'E', '#7db4ff'], ['E', 'H', '#7db4ff'], ['D', 'E', '#c58cff'], ['E', 'F', '#c58cff'], ['F', 'H', '#c58cff'],
];
function subway(c: Ctx, t: number) {
  rr(c, 200, 560, 22, 42, 0, '#3a2f63'); rr(c, 1058, 560, 22, 42, 0, '#3a2f63');
  panel(c, 60, 116, 1160, 452, 30, '#a994ee');
  c.save(); c.beginPath(); c.roundRect(60, 116, 1160, 452, 30); c.clip();
  line(c, [40, 330, 260, 330, 520, 350, 800, 326, 1000, 420, 1240, 440], 'rgba(90,150,220,0.17)', 58);
  c.restore();
  RAILS.forEach(([a, b, col], i) => {
    const k = ease(t, 162.6 + i * 0.1, 163.2 + i * 0.1);
    const p = ST[a]!.p;
    const q = ST[b]!.p;
    if (k > 0) line(c, [...p, lerp(p[0], q[0], k), lerp(p[1], q[1], k)], col, 13);
  });
  const path = ['A', 'C', 'E', 'H'].map((s) => ST[s]!.p);
  const go = ease(t, 166.4, 167.2);
  fade(c, 0.62 * go, () => { rr(c, 62, 118, 1156, 448, 28, '#120f30'); });
  for (let i = 0; i < 3; i++) {
    const k = clamp(go * 3 - i);
    const p = path[i]!;
    const q = path[i + 1]!;
    if (k > 0) { const l = [...p, lerp(p[0], q[0], k), lerp(p[1], q[1], k)]; line(c, l, 'rgba(114,242,182,0.25)', 32); line(c, l, C.mint, 15); }
  }
  for (const [name, s] of Object.entries(ST)) {
    const [x, y] = s.p;
    const wave = 163.9 + s.d * 0.62;
    const hit = pop(t, wave, 0.4);
    const rk = seg(t, wave, wave + 0.9);
    if (rk > 0 && rk < 1) { c.beginPath(); c.arc(x, y, 34 + rk * 90, 0, 7); c.strokeStyle = `rgba(146,200,255,${0.8 * (1 - rk)})`; c.lineWidth = 6; c.stroke(); }
    const onPath = 'ACEH'.includes(name);
    fade(c, onPath ? 1 : 1 - 0.6 * go, () => zoom(c, x, y, pop(t, 162.8 + s.d * 0.2), () => {
      if (hit > 0) glow(c, x, y, 100, onPath && go > 0.5 ? '114,242,182' : '146,200,255', 0.4);
      dot(c, x, y, 35, hit > 0.5 ? (onPath && go > 0.5 ? C.mint : '#bfe0ff') : '#fbf6ff', '#1d1740', 6);
      txt(c, name, x, y + 2, 44, { mono: true, weight: 800, color: '#2a1840' });
    }));
  }
  fade(c, seg(t, 163.4, 164), () => { txt(c, 'you', 190, 490, 38, { color: C.white, halo: true }); txt(c, 'home', 1144, 286, 38, { color: C.white, halo: true }); });
  // train
  const run = clamp((t - 167) / 1.55) * 2.999;
  const tr = Math.floor(run);
  if (t > 166.8) {
    const a = path[tr]!;
    const b = path[tr + 1]!;
    const f = io(run - tr);
    const x = lerp(a[0], b[0], f);
    const y = lerp(a[1], b[1], f);
    c.save(); c.translate(x, y); c.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]));
    glow(c, 40, 0, 110, '255,236,170', 0.7);
    rr(c, -58, -27, 116, 50, [14, 26, 12, 12], '#ffcb61', '#1d1740', 4);
    for (let i = 0; i < 3; i++) rr(c, -46 + i * 31, -16, 23, 20, 5, '#2a1840');
    c.restore();
  }
  fade(c, seg(t, 163.8, 164.3), () => {
    const lvl = clamp(Math.floor((t - 163.9) / 0.62), 0, 3);
    rich(c, go > 0.4 ? 'shortest route: [m:3 stops]' : `stops away: [b:${lvl}]`, 640, 158, 42, { weight: 800 });
  });
}

/* ---------- 9 · dawn and Big-O ---------- */
function finale(c: Ctx, t: number) {
  // the last seconds belong to the sunrise
  const end = ease(t, 176.7, 177.7);
  fade(c, seg(t, 177.6, 178.4), () => txt(c, 'The city is open', 640, 236 + (1 - out(seg(t, 177.6, 178.4))) * 30, 100, { weight: 800, halo: true }));
  fade(c, seg(t, 177.8, 178.6), () => txt(c, 'sorting, searching, heaps, dynamic programming and more', 640, 330, 40, { weight: 600, color: '#fff0dc', halo: true }));
  person(c, lerp(380, 640, seg(t, 176.4, 180)), lerp(760, GROUND, end), 1.05, '#e0565b', t * 8, { bag: true, lantern: true });
  if (end >= 1) return;
  c.globalAlpha *= 1 - end;
  c.translate(0, end * 60);
  panel(c, 60, 116, 660, 464, 28);
  const X = (k: number) => 124 + k * 440;
  const Y = (v: number) => 516 - v * 350;
  line(c, [124, 150, 124, 516, 690, 516], '#f3ecff', 4);
  txt(c, 'more data →', 400, 548, 33, { color: C.dim, weight: 700 });
  c.save(); c.translate(92, 330); c.rotate(-Math.PI / 2); txt(c, 'more work →', 0, 0, 33, { color: C.dim, weight: 700 }); c.restore();
  const plot = (at: number, f: (x: number) => number, xm: number, col: string, rgb: string, s: string, lx: number, ly: number) => {
    const k = ease(t, at, at + 1.3) * xm;
    if (k <= 0) return;
    const pts: number[] = [];
    for (let i = 0; i <= 44; i++) { const x = (i / 44) * k; pts.push(X(x), Y(f(x))); }
    fade(c, 0.22, () => line(c, pts, col, 20));
    line(c, pts, col, 8);
    glow(c, X(k), Y(f(k)), 60, rgb, 0.7); dot(c, X(k), Y(f(k)), 9, '#fff');
    const run = mod(t * 0.45 + ly * 0.01, 1) * k;
    glow(c, X(run), Y(f(run)), 46, rgb, 0.9);
    fade(c, seg(t, at + 1, at + 1.4), () => txt(c, s, lx, ly, 46, { color: col, weight: 800, align: 'left', halo: true }));
  };
  plot(170.3, () => 0.07, 1, C.mint, '114,242,182', 'O(1)', 582, 478);
  plot(171.2, (x) => 0.02 + x * 0.6, 1, C.amber, '255,203,97', 'O(n)', 582, 300);
  plot(172.1, (x) => 0.02 + x * x * 3.4, 0.53, C.coral, '255,143,125', 'O(n²)', 378, 166);
  const signs: [string, string, string][] = [['Sorting', C.blue, '146,200,255'], ['Binary search', C.mint, '114,242,182'], ['Heaps', C.amber, '255,203,97'], ['Dynamic programming', C.purple, '207,171,255'], ['Bit tricks', C.coral, '255,143,125']];
  rr(c, 800, 130, 10, 472, 0, '#1a1538'); rr(c, 1170, 130, 10, 472, 0, '#1a1538');
  signs.forEach(([s, col, rgb], i) => {
    const y = 156 + i * 93;
    const at = 172.8 + i * 0.5;
    const p = pop(t, at, 0.6);
    const flick = t < at + 0.9 && mod(t * 11, 1) < 0.3 ? 0.55 : 1;
    zoom(c, 990, y, p, () => fade(c, flick, () => {
      glow(c, 990, y, 260, rgb, 0.22 + 0.08 * Math.sin(t * 2 + i));
      rr(c, 752, y - 38, 476, 76, 18, C.glass, col, 5);
      txt(c, s, 990, y + 2, 39, { weight: 800, color: col });
    }));
  });
}

const SCENES: Scene[] = [
  { at: 0, title: '', draw: hook },
  { at: 15, title: '[a:Apartment tower]  =  RAM', draw: ram },
  { at: 40, title: '[a:Row of houses]  =  array', draw: street },
  { at: 65, title: '[a:Moving to a longer street]  =  dynamic array', draw: grow },
  { at: 90, title: '[a:Scavenger hunt]  =  linked list', draw: hunt },
  { at: 115, title: '[a:Pile of plates]  =  stack', draw: stack },
  { at: 125, title: '[a:Bus line]  =  queue', draw: queue },
  { at: 135, title: '[a:Post office wall]  =  hash map', draw: post },
  { at: 155, title: '[a:City districts]  =  tree', draw: tree },
  { at: 163, title: '[a:Subway map]  =  graph', draw: subway },
  { at: 170, title: '[a:How fast does the work grow?]  Big-O', draw: finale, end: 177.2 },
];

const CAPTIONS: [number, number, string][] = [
  [0.8, 4.8, 'Every tap on your phone sends a courier into a city'],
  [5.2, 9.9, 'Search, undo, directions: each visits a different building'],
  [10.2, 14.6, 'City layout = [a:data structure]. Courier’s route = [m:algorithm]'],
  [15.6, 21.4, 'Memory is one huge tower. Every flat has a [p:number]'],
  [21.8, 28.3, 'Inside a flat: 8 lamps. Each is a [a:bit], off (0) or on (1)'],
  [28.7, 35.3, 'A whole number moves into [p:4 flats in a row]'],
  [35.7, 39.5, 'Too many tabs? The tower runs out of empty flats'],
  [40.6, 46.2, 'An array: same-size houses, side by side, in order'],
  [46.5, 51.1, 'Each address is exactly [p:4 more] than the last one'],
  [51.4, 56.8, 'So any address is just arithmetic. No searching!'],
  [57.1, 60.4, 'House 2 or house 6: always [m:one jump]'],
  [60.7, 64.5, 'That is how a photo finds pixel 1,000,000 instantly'],
  [65.6, 68.8, 'This street was built with room for 4 houses'],
  [69.1, 72.6, 'A fifth arrives, so we build a street [m:twice as long]'],
  [72.9, 77.2, 'Everyone has to move. That is the [c:slow] part'],
  [77.5, 80, 'Now there is space for the next few arrivals'],
  [80.4, 85, 'Big moves are [c:rare]; most arrivals are [m:cheap]'],
  [85.3, 89.5, 'Spread the cost out, and each one is fast on average'],
  [90.6, 96.8, 'Homes anywhere. Each holds a [a:note with the next address]'],
  [97.1, 103.9, 'No arithmetic here: follow the notes one by one'],
  [104.2, 108, 'Item 500 would mean a very long walk'],
  [108.3, 114.5, 'But a new first home needs just [m:one new note]'],
  [115.6, 120.8, 'Each edit adds a plate. You only touch the [m:top] one'],
  [121.1, 124.5, 'Undo lifts the newest plate: [p:last in, first out]'],
  [125.6, 134.5, 'First to arrive, first to board: [m:first in, first out]'],
  [135.6, 141.7, 'The machine turns a name into a [m:slot number]'],
  [142, 147.3, 'Every letter goes straight to its own slot'],
  [147.6, 154.5, 'Log in: same name, same slot. [m:No searching millions]'],
  [155.4, 162.6, 'One city, two halves, four districts: it branches'],
  [163.2, 166.3, 'A graph: stations joined by lines, in any shape'],
  [166.5, 169.6, 'Spread out stop by stop to find the shortest way home'],
  [170.4, 175.6, 'Same city, more people: which route still works?'],
  [175.9, 181, 'Next: we walk every street, [a:one picture at a time]'],
];

/** Camera position: rests at each scene, glides sideways across each boundary. */
function camera(t: number, still: boolean) {
  let x = 0;
  for (let i = 1; i < SCENES.length; i++) {
    const a = SCENES[i]!.at;
    x += still ? (t >= a ? 1 : 0) : io(seg(t, a - 1.35, a + 0.6));
  }
  return x * GAP;
}

export function renderFilm(c: Ctx, t: number, b: Backdrop, still: boolean) {
  const cam = camera(t, still);
  const pos = cam / GAP;
  const near = Math.round(pos);
  const settle = clamp(1 - Math.abs(pos - near) * 5);
  const focus = settle * (near === 0 ? seg(t, 4.6, 6) : 1 - 0.95 * seg(t, 175.5, 178));
  c.globalAlpha = 1;
  c.globalCompositeOperation = 'source-over';
  drawBackdrop(c, b, t, cam, focus, still);
  drawBetween(c, cam, GAP, SCENES.length - 1);
  // Everything standing on the street is drawn first, then mirrored in the wet road.
  for (let i = 0; i < SCENES.length; i++) {
    const dx = i * GAP - cam;
    if (Math.abs(dx) > W + 120) continue;
    c.save();
    c.translate(dx, 0);
    SCENES[i]!.draw(c, t);
    c.restore();
  }
  // Hide pieces waiting below street level, then lay the road over them.
  drawStreet(c, t, cam, still);

  const vel = still ? 0 : Math.abs(camera(t + 0.02, false) - camera(t - 0.02, false)) / 40;
  if (vel > 0.05) for (let i = 0; i < 22; i++) {
    const x = mod(rnd(i + 400) * 2000 - cam * (1.5 + rnd(i) * 0.5), 2000) - 300;
    glow(c, x, 180 + rnd(i + 300) * 460, 40 + rnd(i + 5) * 60, i % 3 ? '255,190,110' : '190,150,255', 0.4 * clamp(vel));
  }
  c.fillStyle = vgrad(c, 0, 110, 'rgba(10,8,30,0.6)', 'rgba(10,8,30,0)');
  c.fillRect(0, 0, W, 110);

  SCENES.forEach((s, i) => {
    if (!s.title) return;
    const a = win(t, s.at + 0.4, s.end ?? SCENES[i + 1]?.at ?? 999, 0.4);
    fade(c, a, () => rich(c, s.title, 60 - (1 - seg(t, s.at + 0.4, s.at + 1)) * 40, 62, 50, { align: 'left', weight: 800, halo: true, maxW: 1160 }));
  });
  for (const [p, q, s] of CAPTIONS) fade(c, win(t, p, q, 0.35), () => rich(c, s, 640, 679 + (1 - out(seg(t, p, p + 0.4))) * 12, 42, { weight: 700, halo: true, maxW: 1210 }));
  if (t < 0.6) { c.fillStyle = `rgba(13,14,38,${1 - t / 0.6})`; c.fillRect(0, 0, W, H); }
}
