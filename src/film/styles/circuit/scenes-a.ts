import { C, clamp, ease, flash, lin, mix, pop, rnd, route, vis, type Kit, type Pt } from './kit';

const END = 1e9;
type Phase = (u: number, a: number, b: number, f: () => void) => void;
const phaser = (k: Kit): Phase => (u, a, b, f) => k.alpha(vis(u, a > 0 ? a - 0.4 : a, b, 0.5), f);

function phone(k: Kit, x: number, y: number, w: number, h: number, inner: () => void) {
  k.box(x, y, w, h, { color: C.muted, fill: '#060c1c', r: 30, lw: 4, glow: 0.5 });
  k.box(x + w / 2 - 26, y + 14, 52, 7, { color: C.dim, fill: C.dim, lw: 0, r: 4 });
  k.c.save();
  k.c.beginPath(); k.c.roundRect(x + 10, y + 30, w - 20, h - 48, 14); k.c.clip();
  inner();
  k.c.restore();
}

/* ---------------------------------------------------------------- 0 · hook */
const CPU: Pt = [640, 360];
/** Rays leave the processor and run out to the sides, keeping clear of the title above and below. */
const RAYS: Pt[][] = [-3, -2, -1, 0, 1, 2, 3].flatMap((j) => {
  const m = 150 + Math.abs(j) * 30;
  const bend = Math.abs(j * 42 - j * 24);
  const end = 560 - Math.abs(j) * 34;
  const sides = [1, -1].map((s): Pt[] => [[640 + s * 118, 360 + j * 24], [640 + s * m, 360 + j * 24], [640 + s * (m + bend), 360 + j * 42], [640 + s * end, 360 + j * 42]]);
  if (j === 0) return sides;
  const s = Math.sign(j);
  const lane = 192 - Math.abs(j) * 15;
  const caps = [1, -1].map((v): Pt[] => route([[640 + j * 26, 360 + v * 118], [640 + j * 26, 360 + v * lane], [640 + s * (250 + Math.abs(j) * 80), 360 + v * lane]], 14));
  return [...sides, ...caps];
});

export function hook(k: Kit, u: number) {
  const title = 1 - ease(u, 3, 3.7);
  const show = ease(u, 3.2, 4.2);
  const rays = mix(0.22, 1, title);
  const cols = [C.cyan, C.magenta, C.lime, C.violet];
  RAYS.forEach((r, i) => {
    const p = clamp(0.42 + rnd(i) * 0.3 + ease(u, 0, 1.6 + rnd(i)));
    const col = cols[(i * 7 + Math.floor(i / 4)) % 4]!;
    k.trace(r, col, p, { lw: 3, glow: title, alpha: rays * 0.75 });
    if (p < 1) { const e = r.length && slicePoint(r, p); if (e) k.glow(e[0], e[1], 34, col, title); }
    else k.pulse(r, (k.T * 0.42 + rnd(i + 40)) % 1, col, { size: 7, alpha: rays });
  });

  let heat = 0.35 + 0.15 * Math.sin(k.T * 3);
  const cases = [0, 1, 2].map((i) => ({ i, q: u - 3.8 - i * 3.3 }));
  for (const { q } of cases) heat += flash(q, 0.95, 0.7) + flash(q, 1.95, 0.6);

  k.alpha(show, () => {
    const inX: Pt[] = [[326, 360], [524, 360]];
    const ram: Pt[] = [[756, 360], [902, 360]];
    for (const dy of [-26, 0, 26]) {
      k.trace([[326, 360 + dy], [524, 360 + dy]], C.cyan, show, { lw: 3, alpha: 0.5, glow: 0.4 });
      k.trace([[756, 360 + dy], [902, 360 + dy]], C.violet, show, { lw: 3, alpha: 0.5, glow: 0.4 });
    }
    // Memory module
    k.chip(915, 175, 300, 370, { color: C.violet });
    for (let n = 0; n < 30; n++) {
      const cx = 941 + (n % 5) * 51;
      const cy = 201 + Math.floor(n / 5) * 54;
      let lit = 0.12 + 0.12 * Math.sin(k.T * 2 + n * 1.7);
      for (const { i, q } of cases) if (n === [12, 23, 8][i] || n === [13, 18, 14][i]) lit += q > 1.6 ? Math.max(0, 1 - lin(q, 2.6, 3.2)) : 0;
      k.box(cx, cy, 43, 46, { color: C.violet, fill: lit > 0.6 ? C.amber : C.violet, fillAlpha: clamp(0.1 + lit * 0.6), lw: 1.5, r: 6, glow: lit > 0.6 ? 1 : 0 });
    }
    k.text('memory', 1065, 578, { size: 38, color: C.violet });

    phone(k, 78, 140, 236, 440, () => {
      for (const { i, q } of cases) {
        k.alpha(i === 0 ? 1 - lin(q, 3.1, 3.4) : i === 2 ? lin(q, -0.2, 0.1) : vis(q, -0.2, 3.4, 0.3), () => screen(k, i, q));
      }
    });
    for (const { q } of cases) {
      if (q > 0 && q < 1) { k.ring(196, 470, 12 + q * 70, C.text, 1 - q, 4); k.dot(196, 470, 16 * (1 - q), C.text, 0.8); }
      k.pulse(inX, lin(q, 0.35, 0.95), C.cyan, { size: 13 });
      k.pulse(ram, lin(q, 1, 1.55), C.cyan, { size: 13 });
      k.pulse([...ram].reverse(), lin(q, 1.65, 2.1), C.amber, { size: 13 });
      k.pulse([...inX].reverse(), lin(q, 2.1, 2.6), C.amber, { size: 13 });
    }
  });
  k.cpu(CPU[0], CPU[1], 216, clamp(heat, 0, 1.4));

  k.alpha(title, () => {
    k.glow(640, 130, 420, C.bg, 0.2);
    k.text('DSA, the big picture', 640, 130, { size: 92, weight: 800, glow: 22 });
    k.text('Data structures and algorithms,', 640, 584, { size: 44, color: C.text });
    k.text('seen as one living machine', 640, 640, { size: 44, color: C.cyan });
  });
  k.alpha(show, () => k.headline('Every tap is a data problem', u - 3.9));
  k.captions(u, [
    [3.8, 7.1, 'Find one contact among thousands'],
    [7.1, 10.4, 'Undo your last mistake'],
    [10.4, END, 'Find the fastest way home'],
  ]);
}

function slicePoint(r: Pt[], p: number): Pt | undefined {
  let L = 0;
  const seg = r.slice(1).map((q, i) => { const d = Math.hypot(q[0] - r[i]![0], q[1] - r[i]![1]); L += d; return d; });
  let want = p * L;
  for (let i = 0; i < seg.length; i++) {
    const s = seg[i]!;
    if (want <= s) return [mix(r[i]![0], r[i + 1]![0], want / s), mix(r[i]![1], r[i + 1]![1], want / s)];
    want -= s;
  }
  return r[r.length - 1];
}

function screen(k: Kit, which: number, q: number) {
  const done = ease(q, 2.4, 2.8);
  if (which === 0) {
    k.box(104, 186, 184, 40, { color: C.cyan, fill: C.panel2, r: 20, lw: 2.5 });
    k.text('mia', 128, 207, { size: 28, align: 'left', color: C.text });
    for (let i = 0; i < 4; i++) {
      const hit = i === 2;
      const y = 244 + i * 78;
      k.alpha(hit ? 1 : 1 - done * 0.75, () => {
        k.box(98, y, 196, 66, { color: hit && done > 0 ? C.lime : C.line, fill: hit && done > 0 ? C.lime : C.panel2, fillAlpha: hit && done > 0 ? 0.2 * done : 1, r: 12, lw: 2.5, glow: hit ? done : 0 });
        k.dot(130, y + 33, 19, [C.violet, C.magenta, C.amber, C.cyan][i]!);
        k.box(160, y + 20, 110 - (i % 2) * 24, 10, { color: C.muted, fill: C.muted, lw: 0, r: 5 });
        k.box(160, y + 38, 70, 8, { color: C.dim, fill: C.dim, lw: 0, r: 4 });
      });
    }
  } else if (which === 1) {
    for (let i = 0; i < 5; i++) {
      const bad = i === 4;
      const w = bad ? 160 * (1 - done) : 184 - (i % 3) * 34;
      k.box(104, 200 + i * 40, w, 16, { color: bad ? C.coral : C.muted, fill: bad ? C.coral : C.muted, lw: 0, r: 8, glow: bad ? 1 : 0, alpha: bad ? 1 - done : 0.8 });
    }
    const pts: Pt[] = [];
    for (let i = 0; i <= 24; i++) { const a = 0.4 - (i / 24) * 4.2; pts.push([196 + Math.cos(a) * 40, 470 + Math.sin(a) * 40]); }
    k.trace(pts, done > 0 ? C.lime : C.cyan, 1, { lw: 7, arrow: true });
  } else {
    const c = k.c;
    k.box(88, 170, 220, 400, { color: C.line, fill: '#0b1730', lw: 0 });
    c.save(); c.strokeStyle = C.line; c.lineWidth = 7; c.beginPath();
    for (let i = 0; i < 5; i++) { c.moveTo(88, 210 + i * 80); c.lineTo(308, 190 + i * 80); }
    for (let i = 0; i < 4; i++) { c.moveTo(112 + i * 56, 160); c.lineTo(104 + i * 56, 570); }
    c.stroke(); c.restore();
    k.trace([[110, 527], [111, 446], [167, 441], [169, 361], [225, 356], [228, 276], [284, 271], [286, 214]], C.lime, ease(q, 2.2, 3), { lw: 8 });
    k.dot(110, 527, 13, C.cyan); k.ring(110, 527, 18, C.cyan);
    k.dot(286, 214, 13, C.amber); k.ring(286, 214, 18, C.amber);
  }
}

/* ----------------------------------------------------------------- 1 · RAM */
export function ram(k: Kit, u: number) {
  const phase = phaser(k);
  k.headline(u < 8 ? 'RAM: numbered boxes' : u < 15.8 ? 'One box = 1 byte = 8 bits' : u < 20.4 ? 'Bigger things, more boxes' : 'Why too many tabs hurt', u);
  const reads: [number, number][] = [[5, 2.2], [18, 4], [27, 5.8]];

  phase(u, -1.5, 8, () => {
    k.chip(130, 124, 1020, 468, { color: C.violet, sides: 'all', pin: 46 });
    const cx = (n: number) => 160 + (n % 8) * 121;
    const cy = (n: number) => 150 + Math.floor(n / 8) * 106;
    for (const [n, at] of reads) {
      const a = vis(u, at, at + 1.7, 0.25);
      k.alpha(a * 0.5, () => {
        k.box(150, cy(n) - 4, 980, 106, { color: C.cyan, fill: C.cyan, fillAlpha: 0.16, lw: 1.5, r: 12 });
        k.box(cx(n) - 4, 140, 121, 438, { color: C.cyan, fill: C.cyan, fillAlpha: 0.16, lw: 1.5, r: 12 });
      });
    }
    for (let n = 0; n < 32; n++) {
      const p = pop(u, -0.6 + n * 0.045, 0 + n * 0.045);
      let lit = 0;
      for (const [m, at] of reads) if (m === n) lit = Math.max(lit, vis(u, at + 0.35, at + 1.9, 0.3));
      const x = cx(n); const y = cy(n);
      k.at(x + 56, y + 49, p, () => {
        k.box(-56, -49, 113, 98, { color: lit > 0.1 ? C.amber : '#4a4390', fill: lit > 0.1 ? '#3a3010' : '#121533', lw: lit > 0.1 ? 4 : 2, glow: lit * 1.4, r: 10 });
        k.text(`$${n}`, 0, -21, { size: 34, mono: true, color: C.cyan, weight: 700 });
        k.text(String(Math.floor(rnd(n + 3) * 256)), 0, 23, { size: 38, mono: true, color: C.amber, weight: 700, alpha: 0.45 + lit * 0.55, glow: lit * 14 });
      });
    }
    for (const [n, at] of reads) {
      const y = cy(n) + 49;
      k.pulse([[20, y], [cx(n) + 56, y]], lin(u, at - 0.3, at + 0.4), C.cyan, { size: 13, tail: 260 });
      k.alpha(vis(u, at, at + 1.75, 0.25), () => k.rich([['read ', C.muted], [`$${n}`, C.cyan]], 1216, 76, { size: 48, mono: true, align: 'right' }));
    }
  });

  phase(u, 8, 15.8, () => {
    const w = u - 8;
    k.text('a', 640, 180, { size: 120, mono: true, color: C.amber, glow: 24, weight: 700 });
    const bits = '01100001';
    for (let i = 0; i < 8; i++) {
      const x = 134 + i * 128;
      const settled = w > 1.3 + i * 0.28;
      const b = settled ? bits[i]! : rnd(Math.floor(k.T * 9) * 8 + i) > 0.5 ? '1' : '0';
      const on = b === '1' ? 1 : 0;
      const r = route([[640, 240], [640, 270], [x + 58, 270], [x + 58, 306]], 14);
      k.trace(r, C.violet, ease(w, 0.2, 1), { lw: 3, alpha: 0.6, glow: 0.5 });
      k.pulse(r, lin(w, 0.8 + i * 0.28, 1.35 + i * 0.28), C.amber, { size: 9 });
      k.at(x + 58, 390, pop(w, i * 0.05, 0.5 + i * 0.05), () => {
        k.box(-58, -80, 116, 160, { color: on ? C.amber : C.line, fill: on ? '#3a3010' : C.panel, glow: on * 1.1, lw: 4 });
        k.text(b, 0, -14, { size: 82, mono: true, color: on ? C.amber : C.dim, weight: 700, glow: on * 14 });
        k.dot(0, 52, 9, on ? C.amber : '#233556'); if (on) k.glow(0, 52, 34, C.amber, 0.8);
      });
    }
    const br = ease(w, 3.8, 4.6);
    k.trace([[mix(640, 134, br), 494], [mix(640, 1146, br), 494]], C.violet, 1, { alpha: br, lw: 4 });
    k.text('8 switches, each 0 or 1', 640, 548, { size: 52, color: C.violet, alpha: br, weight: 700 });
  });

  phase(u, 15.8, 20.4, () => {
    const w = u - 15.8;
    k.text('7', 640, 178, { size: 116, mono: true, color: C.amber, glow: 24, weight: 700 });
    for (let b = 0; b < 4; b++) {
      const x = 68 + b * 290;
      const p = pop(w, 0.2 + b * 0.2, 0.8 + b * 0.2);
      const r = route([[640, 236], [640, 264], [x + 137, 264], [x + 137, 296]], 14);
      k.trace(r, C.violet, ease(w, 0.1, 0.9), { lw: 3, alpha: 0.7 });
      k.pulse(r, lin(w, 1 + b * 0.25, 1.6 + b * 0.25), C.amber);
      k.at(x + 137, 360, p, () => {
        k.box(-137, -60, 274, 120, { color: C.violet, fill: '#171640', glow: 0.8, lw: 4 });
        for (let i = 0; i < 8; i++) {
          const on = b === 3 && i > 4 && w > 1.9 + i * 0.05;
          k.box(-125 + i * 32, -40, 26, 80, { color: on ? C.amber : '#4a4390', fill: on ? C.amber : '#0b1026', lw: 2, r: 5, glow: on ? 1 : 0 });
        }
        k.text(`$${b}`, 0, 96, { size: 46, mono: true, color: C.cyan, weight: 700 });
      });
    }
    k.rich([['4 bytes ', C.violet], ['× 8 = ', C.muted], ['32 bits', C.amber]], 640, 552, { size: 58, weight: 700, alpha: ease(w, 2, 2.6) });
  });

  phase(u, 20.4, END, () => {
    const w = u - 20.4;
    const f = ease(w, 0.3, 2.9);
    const n = Math.round(1 + f * 39);
    k.box(70, 140, 460, 430, { color: C.cyan, fill: C.panel, r: 18, glow: 0.6 });
    for (let i = 0; i < Math.min(n, 10); i++) k.box(88 + i * 42, 158, 36, 34, { color: C.cyan, fill: i === Math.min(n, 10) - 1 ? C.cyan : C.panel2, r: 8, lw: 2 });
    k.text(String(n), 300, 330, { size: 150, mono: true, weight: 700, glow: 14 });
    k.text(n === 1 ? 'open tab' : 'open tabs', 300, 450, { size: 46, color: C.muted });
    const full = f * 0.96;
    for (let i = 0; i < 84; i++) {
      const on = i / 84 < full;
      const col = i < 42 ? C.lime : i < 66 ? C.amber : C.coral;
      k.box(612 + (i % 12) * 50, 140 + Math.floor(i / 12) * 47, 42, 39, { color: on ? col : C.line, fill: on ? col : C.panel, fillAlpha: on ? 0.55 : 1, lw: 2, r: 7, glow: on && i / 84 > full - 0.08 ? 1.2 : 0 });
    }
    for (let i = 0; i < 4; i++) k.pulse([[530, 220 + i * 70], [612, 220 + i * 70]], (k.T * 1.6 + i * 0.27) % 1, C.cyan, { tail: 60 });
    k.text(`memory ${Math.round(4 + full * 97)}% full`, 912, 530, { size: 52, mono: true, weight: 700, color: f > 0.75 ? C.coral : f > 0.5 ? C.amber : C.lime });
  });
  k.captions(u, [
    [-0.6, 3.6, 'Memory is a long row of tiny boxes'],
    [3.6, 8, 'Every box has a number: its address'],
    [8, 15.8, 'A letter is just a pattern of on and off'],
    [15.8, 20.4, 'A whole number usually fills 4 boxes'],
    [20.4, END, 'too many tabs, no free boxes', true],
  ]);
}

/* -------------------------------------------------------------- 2 · arrays */
const ARR = [5, 2, 9, 4, 7, 1];
const SKY: string[] = (() => {
  const out: string[] = [];
  for (let y = 0; y < 18; y++) for (let x = 0; x < 34; x++) {
    const sun = Math.hypot(x - 13, y - 8.5);
    const ridge = 11 - 3.4 * Math.sin(x * 0.33 + 0.6) - 1.3 * Math.sin(x * 0.9);
    const j = rnd(x + y * 34) * 7;
    let h: number; let s = 78; let l: number;
    if (y > 13) { h = 226; l = 24 + (Math.abs(x - 13) < 4 - (y - 13) * 0.4 + rnd(y) * 2 ? 36 : 0) + j; if (l > 50) h = 34; }
    else if (y > ridge) { h = 250; s = 45; l = 17 + j; }
    else if (sun < 3.6) { h = 45; s = 100; l = 72; }
    else { h = 262 + y * 7.5; l = 34 + y * 2.6 + Math.max(0, 14 - sun * 1.6) + j; }
    out.push(`hsl(${h} ${s}% ${l}%)`);
  }
  return out;
})();

export function arrays(k: Kit, u: number) {
  const phase = phaser(k);
  k.headline(u > 16.75 ? 'Any pixel, one jump' : 'Arrays: items side by side', u, 900);
  const X = 206; const W = 145; const Y = 212 + 46 * (1 - ease(u, 7.6, 8.3));
  const cx = (i: number) => X + i * W + W / 2;

  phase(u, -1.5, 17, () => {
    k.text('arr', X - 24, Y + 65, { size: 46, mono: true, align: 'right', color: C.muted });
    const asks: [number, number][] = [[3, 8.4], [5, 12.8]];
    k.chip(X - 8, Y - 8, W * 6 + 16, 214, { color: C.line, glow: 0, sides: 'tb', pin: 36 });
    for (let i = 0; i < 6; i++) {
      const at = 0.2 + i * 0.5;
      let lit = flash(u, at + 0.5, 1);
      let col: string = C.amber;
      for (const [n, s] of asks) if (n === i) { const v = vis(u, s + 2.9, s + 4.3, 0.25); if (v > 0) { lit = v; col = C.lime; } }
      k.cell(cx(i) - W / 2 + 3, Y, W - 6, 130, String(ARR[i]), { color: col, lit, size: 72, vAlpha: lin(u, at + 0.45, at + 0.6), valueColor: col });
      k.pulse([[cx(i), 110], [cx(i), Y + 60]], lin(u, at, at + 0.55), C.amber, { size: 12 });
      k.text(String(i), cx(i), Y - 46, { size: 44, mono: true, color: C.cyan, alpha: lin(u, i * 0.08, 0.4 + i * 0.08) * (1 - 0) });
      k.text(`$${40 + i * 4}`, cx(i), Y + 166, { size: 42, mono: true, color: C.violet, alpha: ease(u, 2.4 + i * 0.12, 2.9 + i * 0.12), weight: 700 });
    }
    k.alpha(1 - lin(u, 7.6, 8.1), () => {
      for (let i = 0; i < 5; i++) {
        const p = ease(u, 3.4 + i * 0.3, 4 + i * 0.3);
        k.arc(cx(i) + 8, cx(i + 1) - 8, Y + 216, 58, C.magenta, p);
        if (p >= 1) { const h = (k.T * 0.7 - i * 0.2) % 1; k.glow(mix(cx(i) + 8, cx(i + 1) - 8, h), Y + 216 + Math.sin(h * Math.PI) ** 0.7 * 58, 34, C.magenta, 0.9 * Math.sin(h * Math.PI)); }
        k.text('+4', (cx(i) + cx(i + 1)) / 2, Y + 312, { size: 44, mono: true, color: C.magenta, alpha: p, weight: 700 });
      }
    });
    for (const [n, s] of asks) {
      const w = u - s;
      k.alpha(vis(w, 0, 4.3, 0.35), () => {
        const parts: [string, string, string, number][] = [['40', 'start', C.violet, 250], [`${n}`, 'item no.', C.cyan, 480], ['4', 'size', C.magenta, 710], [`$${40 + n * 4}`, 'address', C.lime, 1000]];
        const res: Pt[] = route([[1000, 470], [1000, 444], [cx(n), 444], [cx(n), Y + 200]], 14);
        k.box(120, 470, 1040, 130, { color: C.cyan, fill: C.panel, r: 18, glow: 0.5 });
        parts.forEach(([v, l, c, x], i) => {
          const p = pop(w, 0.3 + i * 0.5, 0.75 + i * 0.5);
          k.at(x, 516, p, () => k.text(v, 0, 0, { size: 68, mono: true, color: c, weight: 700, glow: 12 }));
          k.text(l, x, 573, { size: 36, color: C.muted, alpha: clamp(p) });
        });
        [['+', 365, 0.8], ['×', 595, 1.3], ['=', 840, 1.8]].forEach(([s2, x, a]) => k.text(s2 as string, x as number, 516, { size: 60, mono: true, color: C.muted, alpha: lin(w, a as number, (a as number) + 0.3) }));
        k.trace(res, C.lime, ease(w, 2.2, 2.8), { lw: 4, alpha: 0.8 });
        k.pulse(res, lin(w, 2.4, 3), C.lime, { size: 14 });
        k.glow(cx(n), Y + 65, 150, C.lime, flash(w, 2.95, 1));
      });
    }
    k.badge('O(1)', C.lime, pop(u, 12, 12.6));
  });

  phase(u, 17, END, () => {
    const w = u - 17;
    const s = 25;
    const x0 = 70; const y0 = 132;
    const c = k.c;
    k.box(x0 - 12, y0 - 12, 34 * s + 22, 18 * s + 22, { color: C.cyan, fill: '#060c1c', glow: 0.7, r: 14 });
    const shown = ease(w, -0.9, 1.3) * 52;
    for (let y = 0; y < 18; y++) for (let x = 0; x < 34; x++) {
      const p = clamp(shown - x - y);
      if (p <= 0) continue;
      c.fillStyle = SKY[y * 34 + x]!;
      c.fillRect(x0 + x * s, y0 + y * s, (s - 2) * p, (s - 2) * p);
    }
    const pick = (px: number, py: number, at: number, y: number, label: string) => {
      const p = ease(w, at, at + 0.5);
      const tx = x0 + px * s; const ty = y0 + py * s;
      const r = route([[974, y], [946, y], [946, ty + 12], [tx + s + 4, ty + 12]], 12);
      k.trace(r, C.lime, p, { lw: 5 });
      k.pulse(r, lin(w, at + 0.1, at + 0.7), C.lime, { size: 13 });
      k.box(tx - 5, ty - 5, s + 8, s + 8, { color: C.text, lw: 5, r: 5, glow: 1.5, alpha: lin(w, at + 0.45, at + 0.7) });
      k.alpha(p, () => {
        k.text('pixel', 988, y - 38, { size: 38, align: 'left', color: C.muted });
        k.text(label, 988, y + 10, { size: 46, align: 'left', mono: true, color: C.cyan, weight: 700, max: 260 });
        k.text('1 step', 988, y + 72, { size: 48, align: 'left', color: C.lime, weight: 700, glow: 10 });
      });
    };
    pick(3, 1, 1.6, 200, '3');
    pick(29, 15, 3, 430, '1,000,000');
  });
  k.captions(u, [
    [-0.6, 3.3, 'Neighbours in memory, no gaps'],
    [3.3, 8.1, 'Each number takes 4 boxes, so step by 4'],
    [8.1, 12.6, 'Want item 3? Calculate, then jump'],
    [12.6, 17, 'Item 5? Same one jump. That is O(1)'],
    [17, END, 'a photo is one huge array', true],
  ]);
}

/* ----------------------------------------------------- 3 · growing arrays */
export function growing(k: Kit, u: number) {
  const phase = phaser(k);
  k.headline(u > 19.95 ? 'A feed that never ends' : u > 11.95 ? 'What does each add cost?' : 'When the array is full', u, 860);
  const V = [3, 8, 1, 6, 9, 2, 7, 4];
  const W = 126;
  const ox = (i: number) => 388 + i * W;
  const nx = (i: number) => 136 + i * W;
  const OY = 170 + 120 * (1 - ease(u, 4.5, 5.3)); const NY = 412;

  phase(u, -1.5, 12.2, () => {
    const full = vis(u, 2.9, 5.4, 0.3);
    const oldA = 1 - 0.78 * ease(u, 8.7, 9.4);
    const shake = Math.sin(u * 45) * 7 * flash(u, 3, 0.7);
    k.alpha(oldA, () => {
      k.c.save(); k.c.translate(shake, 0);
      k.chip(ox(0) - 12, OY - 12, W * 4 + 24, 134, { color: full > 0 ? C.coral : C.violet, glow: 0.6 + full, sides: 'tb', pin: 42 });
      for (let i = 0; i < 4; i++) {
        const has = i < 3 || u > 1.6;
        k.cell(ox(i) + 4, OY, W - 8, 110, has ? String(V[i]) : '', { size: 62, lit: Math.max(i === 3 ? flash(u, 1.55) : 0, vis(u, 6 + i * 0.6, 6.5 + i * 0.6, 0.2)), color: C.amber });
      }
      k.c.restore();
      k.text(u > 9 ? 'old area' : u > 1.6 ? '4 of 4' : '3 of 4', 950, OY + 40, { size: 48, mono: true, align: 'left', color: full > 0 ? C.coral : C.muted });
      k.text('FULL', 950, OY + 92, { size: 48, mono: true, align: 'left', color: C.coral, weight: 800, alpha: full, glow: 12 });
    });
    k.pulse(route([[330, 130], [330, 146], [ox(3) + 60, 146], [ox(3) + 60, OY + 50]], 10), lin(u, 1, 1.6), C.amber, { size: 13 });
    // The item that does not fit waits on the left
    const wait = ease(u, 2.2, 2.8) * (1 - ease(u, 9.2, 9.6));
    k.alpha(wait, () => { k.cell(180, OY, 118, 110, '9', { size: 62, color: C.coral, lit: 0.7 }); k.text('next', 239, OY - 34, { size: 38, color: C.muted }); });

    const grow = ease(u, 5, 6);
    k.alpha(lin(u, 4.9, 5.2), () => {
      k.chip(nx(0) - 12, NY - 12, (W * 8 + 24) * Math.max(0.05, grow), 134, { color: C.lime, glow: 1, sides: 'tb', pin: 42 });
      for (let i = 0; i < 8; i++) {
        const arrive = i < 4 ? 6.8 + i * 0.6 : 9.7 + (i - 4) * 0.55;
        k.alpha(lin(grow, i / 8, (i + 1) / 8), () => k.cell(nx(i) + 4, NY, W - 8, 110, u > arrive ? String(V[i]) : '', { size: 62, color: C.lime, lit: flash(u, arrive, 1.1) }));
      }
      k.text('new area, twice as big', 640, NY + 160, { size: 46, color: C.lime, weight: 700, alpha: ease(u, 5.6, 6.2) * (1 - lin(u, 9.2, 9.6)) });
      k.rich([['length ', C.muted], [String(u < 9.7 ? 4 : Math.min(8, 5 + Math.floor((u - 9.7) / 0.55))), C.text], ['   capacity ', C.muted], ['8', C.lime]], 640, NY + 160, { size: 48, mono: true, alpha: lin(u, 9.6, 10) });
    });
    for (let i = 0; i < 4; i++) {
      const p = ease(u, 6 + i * 0.6, 6.85 + i * 0.6);
      const mid = 322 + i * 16;
      const r = route([[ox(i) + 63, OY + 110], [ox(i) + 63, mid], [nx(i) + 63, mid], [nx(i) + 63, NY + 10]], 14);
      k.trace(r, C.amber, p, { lw: 3, alpha: 0.6 * (1 - lin(u, 8.8, 9.3)), glow: 0.6 });
      k.pulse(r, p, C.amber, { size: 14 });
    }
    for (let i = 4; i < 8; i++) k.pulse([[nx(i) + 63, 300], [nx(i) + 63, NY + 40]], lin(u, 9.25 + (i - 4) * 0.55, 9.75 + (i - 4) * 0.55), C.amber, { size: 13 });
  });

  phase(u, 12.2, 20.2, () => {
    const w = u - 12.2;
    const X = 104; const step = 67; const base = 570; const unit = 32;
    let total = 0; let count = 0;
    for (let i = 0; i < 16; i++) {
      const copy = i > 0 && (i & (i - 1)) === 0 ? i : 0;
      const cost = 1 + copy;
      const at = 0.4 + i * 0.24;
      if (w > at) { total += cost; count++; }
      for (let j = 0; j < cost; j++) {
        const a = pop(w, at + j * 0.03, at + 0.3 + j * 0.03);
        k.at(X + i * step + 26, base - j * unit - 14, a, () => k.box(-26, -13, 52, 26, { color: copy ? C.coral : C.lime, fill: copy ? C.coral : C.lime, fillAlpha: j === 0 && copy ? 0.9 : copy ? 0.45 : 0.85, r: 6, lw: 2, glow: flash(w, at, 1.2) + 0.25 }));
      }
      if (copy > 1) k.text(String(cost), X + i * step + 26, base - cost * unit - 22, { size: 44, mono: true, color: C.coral, weight: 700, alpha: lin(w, at + 0.2, at + 0.5) });
    }
    k.trace([[84, base + 8], [1196, base + 8]], C.dim, 1, { lw: 3, glow: 0 });
    k.trace([[84, base - 2 * unit], [1196, base - 2 * unit]], C.amber, ease(w, 4.6, 5.4), { lw: 4 });
    k.text(count < 16 ? `${total} steps for ${count} adds` : '31 steps ÷ 16 adds', 104, 162, { size: 48, mono: true, align: 'left', color: C.muted });
    k.text('≈ 2 per add', 104, 228, { size: 58, mono: true, align: 'left', color: C.amber, weight: 700, alpha: ease(w, 4.8, 5.4), glow: 10 });
    k.at(990, 180, pop(w, 5.4, 6), () => { k.text('O(1)', 0, 0, { size: 128, mono: true, color: C.lime, weight: 800, glow: 26 }); k.text('amortized = on average', 0, 100, { size: 42, color: C.lime }); });
  });

  phase(u, 20.2, END, () => {
    const w = u - 20.2;
    const scroll = w * 120 + ease(w, 0.5, 1.2) * 70 + ease(w, 1.7, 2.4) * 70;
    phone(k, 120, 130, 270, 470, () => {
      for (let i = 0; i < 12; i++) {
        const y = 175 + i * 178 - scroll;
        if (y < -100 || y > 620) continue;
        const col = [C.magenta, C.cyan, C.violet, C.amber, C.lime][i % 5]!;
        k.box(142, y, 226, 164, { color: C.line, fill: C.panel2, r: 14, lw: 2 });
        k.dot(168, y + 27, 13, col);
        k.box(192, y + 20, 100, 12, { color: C.muted, fill: C.muted, lw: 0, r: 6 });
        k.box(156, y + 52, 198, 98, { color: col, fill: col, fillAlpha: 0.32, lw: 2, r: 10 });
      }
    });
    const n = Math.min(30, 12 + Math.floor(Math.max(0, w) * 5.6));
    const rows = 2 + 2 * ease(w, 0.7, 1.2);
    k.box(546, 146, 660, 20 + rows * 82, { color: C.lime, fill: C.panel, glow: 0.8, r: 16 });
    for (let i = 0; i < 32; i++) {
      const row = Math.floor(i / 8);
      if (row >= rows - 0.05) continue;
      const on = i < n;
      k.box(558 + (i % 8) * 80, 157 + row * 82, 74, 74, { color: on ? C.amber : C.line, fill: on ? C.amber : C.bg, fillAlpha: on ? (i === n - 1 ? 0.8 : 0.3) : 1, r: 10, lw: 2.5, glow: i === n - 1 ? 1.4 : 0 });
    }
    for (let i = 0; i < 3; i++) k.pulse([[390, 250 + i * 50], [546, 250 + i * 50]], (k.T * 1.4 + i * 0.33) % 1, C.amber, { tail: 70 });
    k.rich([[`${n} posts, `, C.amber], [`room for ${w > 0.7 ? 32 : 16}`, C.lime]], 876, 556, { size: 50, weight: 700 });
  });
  k.captions(u, [
    [-0.6, 2.8, 'A plain array has a fixed size'],
    [2.8, 5.6, 'No room for the next item'],
    [5.6, 9.2, 'Get twice the space, copy everything over'],
    [9.2, 12.2, 'Now there is room to spare'],
    [12.2, 16.8, 'Green is cheap. Red is a copy day'],
    [16.8, 20.2, 'Big copies are rare, so the average stays low'],
    [20.2, END, 'the list grows as you scroll', true],
  ]);
}
