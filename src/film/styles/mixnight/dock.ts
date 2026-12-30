import { type Hue, type Page, PAGES, type Step, type Watch } from './code';
import { C, clamp, ease, easeOut, lerp, type Pen, seg } from './pen';

export const MONO = "ui-monospace, 'SF Mono', Menlo, Consolas, monospace";
const HUES: Record<Hue, string> = { Y: C.hiYellow, G: C.hiGreen, R: '#ff7d6d', B: '#6aa8ff', P: '#a67dff' };

/** Height of the code dock in logical units; phones get a two-row strip. */
export const dockH = (small: boolean) => (small ? 126 : 206);
/** 0..1: the dock slides up once the film title has been read. */
export const dockUp = (t: number) => ease(seg(t, 3.1, 4));

const RE = /(#.*$)|(f?"[^"]*"?)|\b(def|class|for|while|if|in|is|return)\b|\b(None|True|False)\b|\b(\d+)\b|\b(self)\b|([A-Za-z_]\w*)(?=\()|([A-Za-z_]\w*)|(\s+)|(.)/g;
const TOK = ['', '#8d90ad', '#8fe0ae', '#c3a2ff', '#ff9a8b', '#ffc15c', '#8fbcff', '#8fbcff', '#f6eedb', '#f6eedb', '#b8b8c6'];
const cache = new Map<string, { s: string; c: string; at: number }[]>();
const tokens = (line: string) => {
  let r = cache.get(line);
  if (!r) cache.set(line, (r = [...line.matchAll(RE)].map((m) => { let g = 1; while (g < 10 && m[g] === undefined) g++; return { s: m[0], c: TOK[g]!, at: m.index }; })));
  return r;
};

function code(g: CanvasRenderingContext2D, line: string, n: number, x: number, y: number, fs: number, lit = false) {
  g.font = `500 ${fs}px ${MONO}`;
  const cw = g.measureText('0').width;
  for (const k of tokens(line)) {
    if (k.at >= n) break;
    g.fillStyle = lit && k.c === TOK[1] ? '#d9d6cf' : k.c;
    g.fillText(k.s.slice(0, n - k.at), x + k.at * cw, y);
  }
  return cw;
}

/** Everything the dock shows at time t. */
export function dockState(t: number) {
  let pi = 0;
  PAGES.forEach((p, i) => { if (p.from <= t) pi = i; });
  const page: Page = PAGES[pi]!;
  const chars = page.code.reduce((a, l) => a + l.length + 1, 0);
  const dur = Math.min(2.4, Math.max(0.7, chars / 95), Math.max(0.5, (page.steps[0]?.at ?? 99) - page.from));
  let left = Math.floor(seg(t, page.from, page.from + dur) * chars), cur = 0;
  const shown = page.code.map((l, i) => { const n = clamp(left, 0, l.length); if (left > 0) cur = i; left -= l.length + 1; return n; });
  const done = page.steps.filter((s) => s.at <= t);
  const step: Step | undefined = done[done.length - 1], prev = done[done.length - 2];
  let watch: Watch = [];
  const changed: Record<string, number> = {};
  for (const s of done) if (s.watch) {
    for (const [k, v] of s.watch) if (watch.find((w) => w[0] === k)?.[1] !== v) changed[k] = s.at;
    watch = s.watch;
  }
  // earlier pages of the same stop leave their output in place, like a real console
  const outs = PAGES.slice(0, pi + 1).filter((p) => p.stop === page.stop).flatMap((p) => p.steps).filter((s) => s.out !== undefined && s.at <= t) as (Step & { out: string })[];
  const log = page.file === 'walk.py' ? outs.filter((s) => s.at >= page.from).slice(-1) : page.file === 'route.py' ? outs.filter((s) => s.at >= page.from) : outs;
  return { page, pi, shown, cur, typing: t < page.from + dur, step, prev, watch, changed, log, line: step ? step.line : cur + 1, hue: HUES[step?.hue ?? 'Y'], fade: Math.min(seg(t, page.from - 0.05, page.from + 0.2), 1 - seg(t, (PAGES[pi + 1]?.from ?? 999) - 0.2, (PAGES[pi + 1]?.from ?? 999) - 0.02)) };
}
type State = ReturnType<typeof dockState>;

const FS = 20, LH = 26.5, X0 = 74, ROWS = 6;
const scrollFor = (line: number, n: number) => clamp(line - 4, 0, Math.max(0, n - ROWS));

function panel(p: Pen, y: number, h: number) {
  const g = p.ctx;
  g.fillStyle = 'rgba(4,5,14,0.35)'; g.fillRect(0, y - 9, 1280, 9);
  g.fillStyle = '#0d0f1d'; g.fillRect(0, y, 1280, h + 4);
  p.line(-6, y + 1, 1286, y + 1, { c: C.ink, w: 3.4, seed: 21, amp: 1.6 });
}

/** The code line sits at this height, so threads to the 3D blocks can start there. */
export function drawDock(p: Pen, s: State, t: number, top: number, small: boolean) {
  const g = p.ctx;
  g.save();
  g.textBaseline = 'middle'; g.textAlign = 'left';
  if (small) strip(p, s, t, top); else full(p, s, t, top);
  g.restore();
}

function full(p: Pen, s: State, t: number, top: number) {
  const g = p.ctx, h = 206, y0 = top + 49, blink = p.calm || s.typing || t % 1 < 0.55;
  panel(p, top, h);
  const n = s.page.code.length;
  const at = s.step?.at ?? 0;
  const mv = s.prev ? easeOut(seg(t, at, at + 0.2)) : 1;
  const scroll = lerp(scrollFor(s.prev?.line ?? 1, n), scrollFor(s.step ? s.line : 1, n), mv);
  const typeScroll = s.step ? scroll : scrollFor(Math.min(n, s.cur + 1), n) * 0;
  const ly = (l: number) => y0 + (l - 1 - typeScroll) * LH;
  // notebook rules and margin
  g.strokeStyle = 'rgba(134,150,220,0.13)'; g.lineWidth = 1.2;
  g.beginPath(); for (let i = 0; i < ROWS; i++) { g.moveTo(16, y0 + i * LH + 13); g.lineTo(676, y0 + i * LH + 13); } g.stroke();
  p.line(58, top + 8, 58, top + h - 4, { c: C.coral, w: 1.8, a: 0.55, seed: 8, amp: 0.8 });
  p.line(700, top + 14, 700, top + h - 14, { c: C.line, w: 2, seed: 5 }); p.line(1000, top + 14, 1000, top + h - 14, { c: C.line, w: 2, seed: 6 });
  // header, in the same handwriting as the scene
  p.circle(22, top + 20, 6, { c: C.coral, w: 3, amp: 0.5 }); p.circle(41, top + 20, 6, { c: C.green, w: 3, amp: 0.5 });
  p.group(s.fade, () => p.text(s.page.file, 74, top + 28, 25, { c: C.amber, w: 2.7 }));
  p.text(s.typing ? 'writing...' : 'running', 676, top + 27, 22, { c: s.typing ? C.blue : C.green, align: 'r', w: 2.3 });
  p.text('watch', 720, top + 28, 25, { c: C.soft, w: 2.5 }); p.text('prints', 1020, top + 28, 25, { c: C.soft, w: 2.5 });
  p.group(s.fade, () => {
    g.save(); g.beginPath(); g.rect(0, y0 - LH / 2 - 1, 694, ROWS * LH + 2); g.clip();
    if (s.step) {
      const cy = lerp(ly(s.prev?.line ?? s.line), ly(s.line), mv), recent = 1 - seg(t, at, at + 0.7);
      const len = lerp(s.page.code[(s.prev?.line ?? s.line) - 1]!.length, s.page.code[s.line - 1]!.length, mv);
      p.group(0.85 + 0.5 * recent, () => p.swipe(X0 - 4, cy - 15, len * FS * 0.602 + 14, 28, s.hue, s.prev ? 1 : easeOut(seg(t, at, at + 0.3))));
      p.arrow([[34, cy], [53, cy]], { c: s.hue, w: 3.2, head: 9, amp: 0.4 });
    }
    s.page.code.forEach((l, i) => {
      const y = ly(i + 1);
      const active = s.step && s.line === i + 1;
      g.font = `500 15px ${MONO}`; g.fillStyle = active ? C.ink : '#666b8e'; g.textAlign = 'right';
      if (!active && s.shown[i]! > 0) g.fillText(`${i + 1}`, 47, y);
      g.textAlign = 'left';
      code(g, l, s.shown[i]!, X0, y, FS, active);
    });
    if (blink) { g.fillStyle = C.amber; const l = s.typing ? s.cur : s.line - 1; g.fillRect(X0 + s.shown[l]! * FS * 0.602 + 3, ly(l + 1) - 10, 3, 20); }
    g.restore();
    s.watch.forEach(([k, v], i) => {
      const y = top + 57 + i * 38, f = 1 - seg(t, s.changed[k] ?? -9, (s.changed[k] ?? -9) + 0.8);
      g.font = `500 18px ${MONO}`; g.fillStyle = C.soft; g.fillText(k, 720, y);
      const fs = Math.min(23, 150 / (v.length * 0.605));
      g.font = `700 ${fs}px ${MONO}`;
      const w = Math.max(44, g.measureText(v).width + 24);
      p.rect(824, y - 16, w, 32, { c: f > 0 ? C.amber : C.line, w: 2.2 + f * 1.6, fill: f > 0.01 ? `rgba(255,193,92,${0.24 * f})` : undefined, r: 8, seed: i + 3, amp: 0.9 });
      g.fillStyle = C.amber; g.fillText(v, 836, y + 1);
    });
  });
  s.log.slice(-4).forEach((l, i) => {
    const y = top + 57 + i * 36, a = easeOut(seg(t, l.at, l.at + 0.25)), f = 1 - seg(t, l.at, l.at + 0.9);
    const fs = Math.min(21, 222 / (l.out.length * 0.605));
    if (f > 0) p.swipe(1040, y - 15, l.out.length * fs * 0.605 + 10, 28, C.hiGreen, a * f + 0.001);
    g.globalAlpha = a * (i === Math.min(3, s.log.length - 1) ? 1 : 0.62);
    g.font = `700 21px ${MONO}`; g.fillStyle = C.soft; g.fillText('>', 1020, y);
    g.font = `700 ${fs}px ${MONO}`; g.fillStyle = C.green; g.fillText(l.out, 1042, y + 1);
    g.globalAlpha = 1;
  });
  if (blink && s.log.length < 4) { g.fillStyle = C.soft; g.fillRect(1020, top + 47 + s.log.length * 36, 10, 20); }
}

/** Phones: the running line on one row, its variables and output on the next. */
function strip(p: Pen, s: State, t: number, top: number) {
  const g = p.ctx;
  panel(p, top, 126);
  const l = s.typing || !s.step ? s.cur : s.line - 1;
  const raw = s.page.code[l] ?? '', ind = raw.length - raw.trimStart().length;
  let body = raw.trim();
  const hash = body.indexOf('  #');
  if (hash > 0) body = body.slice(0, hash).trimEnd();
  const n = clamp(s.shown[l]! - ind, 0, body.length);
  const at = s.step?.at ?? 0;
  p.group(s.fade, () => {
    const fs = Math.min(40, 1190 / (body.length * 0.605));
    if (s.step && !s.typing) p.group(1.1, () => p.swipe(56, top + 9, body.length * fs * 0.602 + 16, 50, s.hue, s.prev && s.prev.line === s.line ? 1 : easeOut(seg(t, at, at + 0.3))));
    p.arrow([[14, top + 34], [42, top + 34]], { c: s.hue, w: 5, head: 14, amp: 0.4 });
    code(g, body, n, 62, top + 35, fs);
    let x = 22;
    const outW = s.log.length ? s.log[s.log.length - 1]!.out.length * 21.7 + 60 : 0;
    // the newest variables matter most; drop the oldest when space runs out
    const items = s.watch.map(([k, v]) => ({ k, v, w: (k.length + v.length) * 21 + 58 }));
    while (items.length > 1 && items.reduce((a, b) => a + b.w, 0) > 1240 - outW) items.shift();
    for (const { k, v, w } of items) {
      const f = 1 - seg(t, s.changed[k] ?? -9, (s.changed[k] ?? -9) + 0.8);
      if (f > 0) p.swipe(x - 4, top + 68, w - 22, 48, C.hiYellow, 1);
      g.font = `500 35px ${MONO}`; g.fillStyle = C.soft; g.fillText(k, x, top + 92);
      g.font = `700 35px ${MONO}`; g.fillStyle = C.amber; g.fillText(v, x + k.length * 21 + 16, top + 92);
      x += w;
    }
    const o = s.log[s.log.length - 1];
    if (o) {
      const a = easeOut(seg(t, o.at, o.at + 0.25));
      g.globalAlpha *= a; g.textAlign = 'right'; g.font = `700 35px ${MONO}`; g.fillStyle = C.green; g.fillText(`> ${o.out}`, 1258, top + 92); g.textAlign = 'left';
    }
  });
}
