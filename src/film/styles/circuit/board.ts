import { C, clamp, ease, lin, mix, rnd, type Kit, type Pt } from './kit';
import { arrays, growing, hook, ram } from './scenes-a';
import { bigO, hash, linked, stackQueue, treeGraph } from './scenes-b';

/** The film is one motherboard: nine 1280 x 720 modules in a 3 x 3 snake, and a camera that flies between them. */
const GX = 1280 + 340;
const GY = 720 + 300;
interface Module { at: number; end: number; col: number; row: number; name: string; draw: (k: Kit, u: number) => void }
const mod = (at: number, end: number, col: number, row: number, name: string, draw: Module['draw']): Module => ({ at, end, col, row, name, draw });
const MODULES: Module[] = [
  mod(0, 15, 0, 0, 'START', hook), mod(15, 40, 1, 0, 'MEMORY', ram), mod(40, 65, 2, 0, 'ARRAYS', arrays),
  mod(65, 90, 2, 1, 'GROWING ARRAYS', growing), mod(90, 115, 1, 1, 'LINKED LISTS', linked), mod(115, 135, 0, 1, 'STACKS + QUEUES', stackQueue),
  mod(135, 155, 0, 2, 'HASH MAPS', hash), mod(155, 170, 1, 2, 'TREES + GRAPHS', treeGraph), mod(170, 180, 2, 2, 'BIG-O', bigO),
];
const FLY_IN = 1.5;
const FLY_OUT = 0.2;
const FINALE = 175.3;
const LW = 1280; const LH = 720;
const WORLD = { x0: -520, y0: -460, x1: GX * 2 + 1280 + 520, y1: GY * 2 + 720 + 460 };

export interface Board { traces: Pt[][]; path: Path2D; vias: Path2D; parts: { x: number; y: number; w: number; h: number; c: string }[] }

/** Static copper, built once: random walks on a 40 px grid with 45 degree bends. */
export function buildBoard(): Board {
  const path = new Path2D();
  const vias = new Path2D();
  const traces: Pt[][] = [];
  const dirs: Pt[] = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  let s = 1;
  const r = () => rnd(s++ * 1.37);
  for (let i = 0; i < 230; i++) {
    let x = WORLD.x0 + Math.floor((r() * (WORLD.x1 - WORLD.x0)) / 40) * 40;
    let y = WORLD.y0 + Math.floor((r() * (WORLD.y1 - WORLD.y0)) / 40) * 40;
    let d = Math.floor(r() * 4) * 2;
    const pts: Pt[] = [[x, y]];
    const n = 4 + Math.floor(r() * 5);
    for (let j = 0; j < n; j++) {
      const len = (d % 2 ? 1 + Math.floor(r() * 3) : 3 + Math.floor(r() * 9)) * 40;
      x += dirs[d]![0] * len; y += dirs[d]![1] * len;
      pts.push([x, y]);
      d = (d + (d % 2 ? (r() > 0.5 ? 1 : 7) : r() > 0.5 ? 1 : 7)) % 8;
    }
    // Copper usually runs in small parallel groups.
    const lanes = 1 + Math.floor(r() * 3);
    for (let l = 0; l < lanes; l++) {
      const q = pts.map(([a, b]): Pt => [a + l * 14, b + l * 14]);
      traces.push(q);
      q.forEach((p, j) => (j ? path.lineTo(p[0], p[1]) : path.moveTo(p[0], p[1])));
      for (const e of [q[0]!, q[q.length - 1]!]) { vias.moveTo(e[0] + 7, e[1]); vias.arc(e[0], e[1], 7, 0, 7); }
    }
  }
  const parts: Board['parts'] = [];
  for (let i = 0; i < 90; i++) {
    const vertical = i % 2 === 0;
    const g = Math.floor(r() * 4) - 1;
    const x = vertical ? g * GX + 1280 + 50 + r() * 200 : WORLD.x0 + r() * (WORLD.x1 - WORLD.x0);
    const y = vertical ? WORLD.y0 + r() * (WORLD.y1 - WORLD.y0) : g * GY + 720 + 90 + r() * 130;
    const big = r() > 0.7;
    parts.push({ x, y, w: big ? 74 : 40, h: big ? 74 : 20, c: [C.cyan, C.magenta, C.lime, C.violet][Math.floor(r() * 4)]! });
  }
  return { traces, path, vias, parts };
}

interface Cam { x: number; y: number; z: number }
const centre = (m: Module): Cam => ({ x: m.col * GX + LW / 2, y: m.row * GY + LH / 2, z: 1 });

function camera(t: number, reduced: boolean): { cam: Cam; dip: number } {
  const last = MODULES[MODULES.length - 1]!;
  if (t >= FINALE) {
    const p = ease(t, FINALE, FINALE + 2.1);
    const from = centre(last);
    const wide: Cam = { x: GX + LW / 2, y: GY + LH / 2 - 50, z: LH / (GY * 2 + LH + 270) };
    if (reduced) return { cam: t < FINALE + 0.5 ? from : wide, dip: 1 - Math.abs(lin(t, FINALE, FINALE + 1) * 2 - 1) };
    const z = Math.exp(mix(0, Math.log(wide.z), p));
    // Tie the pan to the zoom so the last module shrinks into its place on the board.
    const q = (1 / z - 1) / (1 / wide.z - 1);
    return { cam: { x: mix(from.x, wide.x, q), y: mix(from.y, wide.y, q), z }, dip: 0 };
  }
  let i = 0;
  MODULES.forEach((m, j) => { if (t >= m.at - (j ? FLY_IN : 0)) i = j; });
  const m = MODULES[i]!;
  const a = MODULES[i - 1];
  const to = centre(m);
  if (!a || t >= m.at + FLY_OUT) {
    if (reduced) return { cam: to, dip: 0 };
    // Slow push-in keeps the frame alive.
    const drift = lin(t, m.at + FLY_OUT, m.end - FLY_IN);
    const e = Math.sin(drift * Math.PI);
    return { cam: { x: to.x + e * 5, y: to.y, z: 1 + e * 0.018 }, dip: 0 };
  }
  const p = lin(t, m.at - FLY_IN, m.at + FLY_OUT);
  const from = centre(a);
  if (reduced) return { cam: p < 0.5 ? from : to, dip: 1 - Math.abs(p * 2 - 1) };
  const q = ease(p, 0, 1);
  return { cam: { x: mix(from.x, to.x, q), y: mix(from.y, to.y, q), z: 1 - Math.sin(p * Math.PI) ** 2 * 0.42 }, dip: 0 };
}

const HIGHWAYS: { pts: Pt[]; vertical: boolean }[] = MODULES.slice(1).map((b, i) => {
  const a = MODULES[i]!;
  const vertical = a.col === b.col;
  const A = centre(a); const B = centre(b);
  const s = Math.sign(B.x - A.x);
  return vertical
    ? { vertical, pts: [[A.x + 420, A.y + 394], [B.x + 420, B.y - 394]] }
    : { vertical, pts: [[A.x + s * 674, A.y], [B.x - s * 674, B.y]] };
});

export function drawFrame(k: Kit, board: Board, t: number, reduced: boolean) {
  const c = k.c;
  const { cam, dip } = camera(t, reduced);
  c.fillStyle = C.bg;
  c.fillRect(0, 0, LW, LH);
  const g = c.createRadialGradient(640, 330, 60, 640, 360, 800);
  g.addColorStop(0, '#0c1c40'); g.addColorStop(1, C.bg);
  c.fillStyle = g;
  c.fillRect(0, 0, LW, LH);

  const vw = LW / cam.z / 2; const vh = LH / cam.z / 2;
  const seen = (x0: number, y0: number, x1: number, y1: number) => x1 > cam.x - vw && x0 < cam.x + vw && y1 > cam.y - vh && y0 < cam.y + vh;

  c.save();
  c.translate(LW / 2, LH / 2);
  c.scale(cam.z, cam.z);
  c.translate(-cam.x, -cam.y);

  c.save();
  c.lineJoin = 'round';
  c.strokeStyle = '#1f4a80'; c.lineWidth = 4; c.globalAlpha = 0.75; c.stroke(board.path);
  c.fillStyle = '#3a76b5'; c.fill(board.vias);
  c.restore();
  board.traces.forEach((r, i) => {
    if (i % 3) return;
    const a = r[0]!; const z = r[r.length - 1]!;
    if (!seen(Math.min(a[0], z[0]) - 300, Math.min(a[1], z[1]) - 300, Math.max(a[0], z[0]) + 300, Math.max(a[1], z[1]) + 300)) return;
    k.pulse(r, (k.T * (0.08 + rnd(i) * 0.1) + rnd(i + 7)) % 1, [C.cyan, C.magenta, C.lime, C.violet][i % 4]!, { size: 7, tail: 160 });
  });
  for (const p of board.parts) if (seen(p.x, p.y, p.x + p.w, p.y + p.h)) k.chip(p.x, p.y, p.w, p.h, { color: p.c, glow: 0.4, r: 6, pin: 16 });

  // Highways between modules
  HIGHWAYS.forEach(({ pts, vertical }, h) => {
    const [a, b] = [pts[0]!, pts[1]!];
    if (!seen(Math.min(a[0], b[0]) - 100, Math.min(a[1], b[1]) - 100, Math.max(a[0], b[0]) + 100, Math.max(a[1], b[1]) + 100)) return;
    const live = t >= MODULES[h + 1]!.at - FLY_IN ? 1 : 0.25;
    for (let l = -4; l <= 4; l++) {
      const o = l * 24;
      const r: Pt[] = vertical ? [[a[0] + o, a[1]], [b[0] + o, b[1]]] : [[a[0], a[1] + o], [b[0], b[1] + o]];
      const col = [C.cyan, C.magenta, C.lime][(l + 4) % 3]!;
      k.trace(r, col, 1, { lw: 4, alpha: 0.6 * live, glow: 0.8 });
      if (live === 1) for (let j = 0; j < 2; j++) k.pulse(r, (k.T * 1.3 + rnd(l + h * 9 + 50) + j * 0.5) % 1, col, { size: 12, tail: 150 });
    }
  });

  MODULES.forEach((m, i) => {
    const x = m.col * GX; const y = m.row * GY;
    if (!seen(x - 40, y - 150, x + 1320, y + 760)) return;
    const u = Math.min(t, m.end) - m.at;
    const awake = i === 0 ? 1 : lin(t, m.at - FLY_IN - 0.1, m.at - 0.9);
    c.save();
    c.translate(x, y);
    k.box(-34, -34, 1348, 788, { color: awake > 0 ? '#2f6aa8' : C.line, fill: '#050b1c', fillAlpha: 0.86, r: 40, lw: 6, glow: awake * 0.6 });
    k.text(`${i + 1}  ${m.name}`, 0, -98, { size: 74, mono: true, align: 'left', weight: 700, color: awake > 0 ? C.cyan : C.dim });
    k.alpha(awake, () => m.draw(k, u));
    c.restore();
  });
  c.restore();

  // Soft vignette, then the closing title.
  const v = c.createRadialGradient(640, 360, 420, 640, 360, 800);
  v.addColorStop(0, '#02040c00'); v.addColorStop(1, '#02040ccc');
  c.fillStyle = v; c.globalAlpha = 0.3; c.fillRect(0, 0, LW, LH); c.globalAlpha = 1;
  const fin = ease(t, 177.7, 178.7);
  k.alpha(fin, () => {
    const s = c.createLinearGradient(0, 0, 0, LH);
    s.addColorStop(0, '#040816f2'); s.addColorStop(0.3, '#040816d0'); s.addColorStop(0.42, '#04081640');
    s.addColorStop(0.6, '#04081640'); s.addColorStop(0.72, '#040816d0'); s.addColorStop(1, '#040816f2');
    c.fillStyle = s; c.fillRect(0, 0, LW, LH);
    k.text('One machine. Every idea connected.', 640, 130, { size: 66, weight: 800, glow: 18, max: 1180 });
    k.text('Next: sorting, searching, graphs,', 640, 582, { size: 46, color: C.cyan });
    k.text('dynamic programming and bit tricks', 640, 642, { size: 46, color: C.cyan });
  });
  if (dip > 0) { c.fillStyle = C.bg; c.globalAlpha = clamp(dip); c.fillRect(0, 0, LW, LH); c.globalAlpha = 1; }
}
