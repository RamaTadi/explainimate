import { clamp, C, ease, easeOut, lerp, Pen, rnd, seg, textW, win, W, H, type Pt } from './pen';
import { CAPTIONS, NOTEPAD, PAGES, STAMPS, SUMS, TITLES, type Page, type Step, type Watch } from './script';
import type { Frame } from './world';

/* Everything drawn flat on top of the 3D scene, in 1280 x 720 units: marker titles, sticky-note captions and the notepad with the running code. */

const MONO = "ui-monospace, 'SF Mono', Menlo, Consolas, monospace";
/** The notepad sheet. Its middle is where the page flips: rings along the top edge. */
const N = { x: 806, y: 30, w: 458, h: 676 };
const CODE = { x: N.x + 42, y: N.y + 92, fs: 19.6, lh: 25.6 };
const WATCH_Y = N.y + 506, OUT_Y = N.y + 604;
export const isSmall = (width: number) => width < 620;

/** How far the notepad has slid in, 0..1. */
const notepad = (t: number) => ease(seg(t, NOTEPAD.inAt, NOTEPAD.inAt + NOTEPAD.d)) * (1 - ease(seg(t, NOTEPAD.outAt, NOTEPAD.outAt + NOTEPAD.d)));

/** The part of the stage the 3D picture may use at time t. */
export function frameAt(t: number, small: boolean): Frame {
  if (small) return { cx: 640, cy: 376, w: 1180, h: 436, line: 5 };
  const p = notepad(t);
  return { cx: lerp(640, 402, p), cy: 352, w: lerp(1200, 756, p), h: 520, line: 3 };
}

const RE = /(#.*$)|(f?"[^"]*"?)|\b(def|class|for|while|if|in|return|not|from|import)\b|\b(None|True|False)\b|\b(\d+)\b|\b(self)\b|([A-Za-z_]\w*)(?=\()|([A-Za-z_]\w*|\s+|.)/g;
const TOK = [C.soft, '#11784a', C.purple, '#c23a2b', '#b45f00', C.blue, C.blue, C.ink];
const tokens = new Map<string, { s: string; c: string }[]>();
function tokenize(line: string) {
  let r = tokens.get(line);
  if (!r) {
    r = [...line.matchAll(RE)].map((m) => {
      let g = 1;
      while (g < 8 && m[g] === undefined) g++;
      return { s: m[0], c: TOK[g - 1] ?? C.ink };
    });
    tokens.set(line, r);
  }
  return r;
}

const mono = (g: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, c: string, w = 600, align: CanvasTextAlign = 'left') => {
  g.font = `${w} ${size}px ${MONO}`; g.fillStyle = c; g.textAlign = align; g.textBaseline = 'alphabetic';
  g.fillText(s, x, y);
};
/** First n characters of a syntax-coloured line. Returns the x where it stops. */
function codeLine(g: CanvasRenderingContext2D, line: string, n: number, x: number, y: number, size: number) {
  g.font = `600 ${size}px ${MONO}`; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  let left = n;
  for (const k of tokenize(line)) {
    if (left <= 0) break;
    const s = k.s.slice(0, left);
    g.fillStyle = k.c; g.fillText(s, x, y);
    x += g.measureText(s).width; left -= k.s.length;
  }
  return x;
}

/** Characters typed so far on every line, and which line the pencil is on. */
function typed(p: Page, t: number) {
  const n = p.code.map(() => 0);
  let line = 0, busy = false;
  for (const s of p.typing) {
    if (t < s.from) break;
    const total = p.code.slice(s.a - 1, s.b).reduce((k, l) => k + l.length + 1, 0);
    let left = Math.floor(seg(t, s.from, s.to) * total);
    busy = t < s.to;
    for (let i = s.a - 1; i < s.b && left > 0; i++) {
      const len = p.code[i]!.length;
      n[i] = Math.min(len, left);
      line = i;
      left -= len + 1;
    }
  }
  return { n, line, busy };
}
function status(p: Page, t: number) {
  let step: Step | undefined, prev: Step | undefined, out: Step | undefined, watch: Watch = [];
  const changed: Record<string, number> = {}, log: Step[] = [];
  for (const s of p.steps) {
    if (s.at > t) break;
    prev = step; step = s;
    if (s.out !== undefined) { out = s; log.push(s); }
    if (!s.watch) continue;
    for (const [k, v] of s.watch) if (watch.find((w) => w[0] === k)?.[1] !== v) changed[k] = s.at;
    watch = s.watch;
  }
  return { step, prev, out, watch, changed, log };
}

/** Grain, soft corners and the blank sheet of the notepad, painted once per size. */
export interface Paper { key: string; sheet: HTMLCanvasElement; grain: HTMLCanvasElement }
export function makePaper(w: number, h: number): Paper {
  const mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const grain = mk(), gg = grain.getContext('2d')!;
  const tile = document.createElement('canvas');
  tile.width = tile.height = 200;
  const tg = tile.getContext('2d')!, im = tg.createImageData(200, 200);
  for (let i = 0; i < 40000; i++) { const v = rnd(i * 0.731); im.data[i * 4] = 110; im.data[i * 4 + 1] = 84; im.data[i * 4 + 2] = 40; im.data[i * 4 + 3] = v > 0.5 ? (v - 0.5) * 26 : 0; }
  tg.putImageData(im, 0, 0);
  gg.fillStyle = gg.createPattern(tile, 'repeat')!; gg.fillRect(0, 0, w, h);
  gg.setTransform(w / W, 0, 0, h / H, 0, 0);
  gg.lineCap = 'round';
  for (let i = 0; i < 130; i++) {
    const x = rnd(i + 0.3) * W, y = rnd(i + 900.1) * H, a = rnd(i + 77.7) * 6.28, l = 5 + rnd(i + 5.5) * 14;
    gg.strokeStyle = `rgba(130,100,50,${0.05 + rnd(i + 12.2) * 0.07})`; gg.lineWidth = 1;
    gg.beginPath(); gg.moveTo(x, y); gg.quadraticCurveTo(x + Math.cos(a) * l, y + Math.sin(a) * l, x + Math.cos(a + 0.7) * l * 1.7, y + Math.sin(a + 0.7) * l * 1.7); gg.stroke();
  }
  const vg = gg.createRadialGradient(W / 2, H / 2, H * 0.5, W / 2, H / 2, W * 0.62);
  vg.addColorStop(0, 'rgba(150,110,50,0)'); vg.addColorStop(1, 'rgba(150,110,50,0.09)');
  gg.fillStyle = vg; gg.fillRect(0, 0, W, H);

  const sheet = mk(), g = sheet.getContext('2d')!, k = w / W;
  g.setTransform(k, 0, 0, h / H, 0, 0);
  g.fillStyle = '#fffcf3'; g.beginPath(); g.roundRect(N.x, N.y, N.w, N.h, 10); g.fill();
  g.strokeStyle = 'rgba(80,130,210,0.2)'; g.lineWidth = 1.2;
  for (let y = CODE.y + 7; y < WATCH_Y - 34; y += CODE.lh) { g.beginPath(); g.moveTo(N.x + 4, y); g.lineTo(N.x + N.w - 4, y); g.stroke(); }
  g.strokeStyle = 'rgba(220,70,54,0.4)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(CODE.x - 9, N.y + 60); g.lineTo(CODE.x - 9, WATCH_Y - 34); g.stroke();
  new Pen(g, 0, false).rect(N.x, N.y, N.w, N.h, { w: 3.4, r: 10, amp: 1.1, seed: 5 });
  return { key: `${w}x${h}`, sheet, grain };
}

/** One page of the notepad: file name, code, watch boxes and printed output. */
function page(k: Pen, p: Page, t: number, sheet: HTMLCanvasElement) {
  const g = k.ctx;
  g.drawImage(sheet, 0, 0, W, H);
  const ty = typed(p, t), st = status(p, t);
  // title bar of a tiny hand-drawn terminal
  [C.coral, C.hiYellow, C.hiGreen].forEach((c, i) => k.circle(N.x + 26 + i * 22, N.y + 42, 7, { fill: c, w: 2.4, amp: 0.4, seed: i + 2 }));
  k.text(p.file, N.x + 104, N.y + 51, 30, { w: 3.1 });
  k.text(ty.busy ? '[b:writing]' : '[g:running]', N.x + N.w - 20, N.y + 50, 24, { align: 'r', w: 2.6 });
  const yOf = (l: number) => CODE.y + (l - 1) * CODE.lh;
  if (st.step && !ty.busy) {
    const from = st.prev?.line ?? st.step.line, y = lerp(yOf(from), yOf(st.step.line), easeOut(seg(t, st.step.at, st.step.at + 0.16)));
    const len = p.code[st.step.line - 1]!.length, fresh = from !== st.step.line || !st.prev ? seg(t, st.step.at, st.step.at + 0.3) : 1;
    k.swipe(CODE.x - 4, y - 19, Math.max(60, len * CODE.fs * 0.602) + 10, 25, C.hiYellow, 0.35 + 0.65 * fresh);
    k.arrow([[N.x + 6, y - 7], [N.x + 26, y - 6.4]], { c: C.coral, w: 3.4, head: 9, amp: 0.3 });
  }
  p.code.forEach((l, i) => {
    const hot = !ty.busy && st.step?.line === i + 1;
    if (!hot) mono(g, String(i + 1), CODE.x - 14, yOf(i + 1), 13.5, '#b9ab8c', 500, 'right');
    if (ty.n[i]) codeLine(g, l, ty.n[i]!, CODE.x, yOf(i + 1), CODE.fs);
  });
  if (ty.busy) {
    const x = CODE.x + ty.n[ty.line]! * CODE.fs * 0.602 + 2, y = yOf(ty.line + 1) - 4;
    pencil(g, x, y, Math.sin(t * 38) * 1.6);
  }
  // watch: one sticky tab per variable
  k.text('watch', N.x + 18, WATCH_Y - 10, 24, { c: C.soft, w: 2.6 });
  const tint = [C.hiBlue, C.hiOrange, C.hiPurple, C.hiGreen], cw = (N.w - 36 - 24) / 4;
  st.watch.forEach(([name, v], i) => {
    const f = 1 - seg(t, st.changed[name]!, st.changed[name]! + 0.5), x = N.x + 18 + i * (cw + 8);
    k.group(1, () => {
      k.rect(-cw / 2, -29, cw, 58, { fill: f > 0.02 ? C.hiYellow : tint[i], w: 2.4 + f * 1.6, r: 6, amp: 0.7, seed: i + 3 });
      mono(g, name, 0, -9, Math.min(15, (cw - 10) / (name.length * 0.602)), '#6d6657', 600, 'center');
      mono(g, v, 0, 18, Math.min(23, (cw - 12) / (v.length * 0.602)), C.ink, 700, 'center');
    }, x + cw / 2, WATCH_Y + 32, 1 + 0.09 * f * Math.sin(f * 3.1), (i % 2 ? 1 : -1) * 0.012);
  });
  if (!st.watch.length) k.text('nothing yet...', N.x + 22, WATCH_Y + 38, 26, { c: '#b9ab8c', w: 2.6 });
  // printed output
  k.text('prints', N.x + 18, OUT_Y + 14, 24, { c: C.soft, w: 2.6 });
  k.rect(N.x + 18, OUT_Y + 24, N.w - 36, 36, { fill: C.ink, w: 2.4, r: 6, amp: 0.8 });
  const many = st.log.length > 1 && st.log.every((s, i) => s.out!.length < 8 && !s.out!.startsWith(`${st.log[i - 1]?.out} `)); // a growing print(end=" ") line is shown once
  const line = many ? st.log.slice(-4).map((s) => s.out).join('  ') : st.out?.out ?? '';
  mono(g, '>', N.x + 30, OUT_Y + 49, 19, C.hiGreen, 700);
  mono(g, line, N.x + 50, OUT_Y + 49, Math.min(20, 350 / (line.length * 0.602)), st.out && t - st.out.at < 0.5 ? C.hiYellow : '#fdf6e3', 600);
}

function pencil(g: CanvasRenderingContext2D, x: number, y: number, wob: number) {
  g.save(); g.translate(x, y + wob); g.rotate(0.7);
  g.lineJoin = 'round'; g.strokeStyle = C.ink; g.lineWidth = 2;
  g.fillStyle = '#f3dcae'; g.beginPath(); g.moveTo(0, 0); g.lineTo(6, -14); g.lineTo(-6, -14); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#ffb53d'; g.beginPath(); g.rect(-6, -58, 12, 44); g.fill(); g.stroke();
  g.fillStyle = '#ffb3c6'; g.beginPath(); g.roundRect(-6, -68, 12, 10, 3); g.fill(); g.stroke();
  g.fillStyle = C.ink; g.beginPath(); g.moveTo(0, 0); g.lineTo(2.4, -5); g.lineTo(-2.4, -5); g.fill();
  g.restore();
}

function rings(g: CanvasRenderingContext2D) {
  g.lineCap = 'round';
  for (let x = N.x + 30; x < N.x + N.w - 16; x += 40) {
    g.fillStyle = '#5b5146'; g.beginPath(); g.ellipse(x, N.y + 15, 5.4, 4.6, 0, 0, 7); g.fill();
    g.strokeStyle = '#4b4a55'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, N.y + 14); g.bezierCurveTo(x - 9, N.y - 2, x - 6, N.y - 20, x + 3, N.y - 15); g.stroke();
    g.strokeStyle = '#c3c4cf'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - 2, N.y + 9); g.bezierCurveTo(x - 9, N.y - 3, x - 6, N.y - 18, x + 1, N.y - 16); g.stroke();
  }
}

/** Index of the page on top, and how far it has flipped away (0..1). */
function pageAt(t: number) {
  let i = 0;
  PAGES.forEach((p, j) => { if (t >= p.from - 0.1) i = j; });
  const nxt = PAGES[i + 1];
  return { i, q: nxt ? seg(t, nxt.from - 0.6, nxt.from - 0.1) : 0 };
}

const wraps = new Map<string, string[]>();
/** Breaks a caption into lines without splitting a "[g:coloured run]". */
function wrap(s: string, size: number, max: number) {
  const id = `${size}|${max}|${s}`;
  const hit = wraps.get(id);
  if (hit) return hit;
  const words = s.match(/(?:\[[^\]]*\]|[^\s[])+/g) ?? [s];
  const fit = (m: number) => {
    const out: string[] = [];
    for (const w of words) {
      const last = out[out.length - 1];
      if (last !== undefined && textW(`${last} ${w}`, size) <= m) out[out.length - 1] = `${last} ${w}`; else out.push(w);
    }
    return out;
  };
  let best = fit(max);
  // narrow the box while the number of lines stays the same, so both lines come out similar
  for (let m = max - 20; best.length > 1 && m > max / 2; m -= 20) { const r = fit(m); if (r.length > best.length) break; best = r; }
  wraps.set(id, best);
  return best;
}

const STICKY = ['#ffe884', '#c9e6ff', '#ffd9a3', '#c9f3d4', '#e3d3ff', '#ffd0db'];
const STAMP = { g: [C.green, C.hiGreen], o: [C.amber, C.hiOrange], r: [C.coral, C.hiPink], p: [C.purple, C.hiPurple] } as const;

function captions(k: Pen, t: number, cx: number, small: boolean) {
  const size = small ? 50 : 34, max = small ? 1130 : 660;
  CAPTIONS.forEach(([a, b, s], i) => {
    if (t < a || t > b) return;
    const lines = wrap(s, size, max), lh = size * 1.16;
    const w = Math.max(...lines.map((l) => textW(l, size))) + size * 1.5, h = lines.length * lh + size * 0.75;
    const o = 1 - seg(t, b - 0.25, b);
    k.group(o, () => k.sticky(cx - w / 2, (small ? 704 : 700) - h, w, h, STICKY[i % 6]!, seg(t, a, a + 0.35), (i % 2 ? 1 : -1) * 0.008, () => {
      let done = 0;
      const all = lines.reduce((n, l) => n + l.length, 0), upto = seg(t, a + 0.1, a + 1) * all;
      lines.forEach((l, j) => {
        k.text(l, w / 2, size * 1.06 + j * lh, size, { align: 'c', p: clamp((upto - done) / l.length), w: size * 0.1 });
        done += l.length;
      });
    }));
  });
}

function titles(k: Pen, t: number, small: boolean) {
  const x = small ? 36 : 40, size = small ? 58 : 47;
  TITLES.forEach(([a, b, s]) => {
    const y = small && a < NOTEPAD.outAt ? 222 : 74; // on phones titles sit under the code strip while it is there
    const end = small ? Math.min(b, a + 2.8) : b;
    if (t < a || t > end) return;
    k.group(1 - seg(t, end - 0.35, end), () => {
      k.text(s, x, y, size, { p: seg(t, a, a + 0.9), pen: true });
      k.curve([[x + 2, y + 17], [x + textW(s, size) * 0.5, y + 13], [x + textW(s, size) + 8, y + 18]], { c: C.coral, w: 5, p: seg(t, a + 0.8, a + 1.2) });
    });
  });
}

/** The marker line that ties the running code line to the block it moves. */
function tie(k: Pen, t: number, spot: [number, number] | null, small: boolean) {
  if (!spot || small) return;
  const { i, q } = pageAt(t), p = PAGES[i]!;
  if (q > 0 || typed(p, t).busy) return;
  const { step } = status(p, t);
  if (!step) return;
  const next = p.steps.find((s) => s.at > t)?.at ?? Infinity, end = Math.min(step.at + 1.9, next);
  if (next - step.at < 0.42) return;
  const a = Math.min(notepad(t), 1 - seg(t, end - (next === end ? 0.06 : 0.4), end));
  const x0 = N.x - 4, y0 = CODE.y + (step.line - 1) * CODE.lh - 7;
  const x1 = Math.min(spot[0] + 10, x0 - 26), y1 = clamp(spot[1], 110, 620), dx = x0 - x1;
  const pts: Pt[] = [[x0, y0], [x0 - dx * 0.3, y0 + (y1 - y0) * 0.12 - 14], [x0 - dx * 0.7, y1 + (y0 - y1) * 0.12 - 14], [x1, y1]];
  k.group(a, () => k.arrow(pts, { c: C.coral, w: 4, head: 16, p: seg(t, step.at, step.at + 0.3), amp: 1, seed: 21 }));
}

/** On phones: the running line, its variables and its output in one strip across the top. */
function strip(k: Pen, t: number) {
  const on = Math.min(seg(t, NOTEPAD.inAt, NOTEPAD.inAt + 0.5), 1 - seg(t, NOTEPAD.outAt, NOTEPAD.outAt + 0.5)), { i, q } = pageAt(t), p = PAGES[i]!;
  if (on <= 0) return;
  const g = k.ctx;
  k.group(on, () => {
    g.fillStyle = 'rgba(80,60,30,0.14)'; g.beginPath(); g.roundRect(16, 14, 1256, 146, 16); g.fill();
    k.rect(12, 8, 1256, 146, { fill: '#fffcf3', w: 5, r: 14, amp: 1.2, seed: 5 });
    k.group(1 - q, () => {
      const ty = typed(p, t), st = status(p, t), run = st.step && !ty.busy ? st.step.line - 1 : ty.line;
      const src = p.code[run]!, code = src.trimStart(), size = Math.min(48, 1150 / (code.length * 0.602));
      if (st.step && !ty.busy) k.swipe(66, 25, code.length * size * 0.602 + 12, 52, C.hiYellow, 1);
      k.arrow([[28, 48], [56, 49]], { c: C.coral, w: 6, head: 15, amp: 0.3 });
      codeLine(g, code, ty.n[run]! - (src.length - code.length), 72, 64, size);
      let x = 34;
      const chip = (s: string, c: string) => {
        g.font = `700 38px ${MONO}`;
        const w = g.measureText(s).width + 28;
        if (x + w > 1254) return;
        k.rect(x, 92, w, 52, { fill: c, w: 3.4, r: 10, amp: 0.6, seed: 4 });
        mono(g, s, x + 14, 131, 38, c === C.ink ? '#fdf6e3' : C.ink, 700);
        x += w + 14;
      };
      if (st.out) chip(`> ${st.out.out}`, C.ink);
      st.watch.slice(-3).forEach(([n, v], j) => chip(`${n}=${v}`, t - st.changed[n]! < 0.5 ? C.hiYellow : [C.hiBlue, C.hiOrange, C.hiPurple][j]!));
    });
  });
}

export function drawOverlay(g: CanvasRenderingContext2D, paper: Paper, t: number, calm: boolean, small: boolean, spot: [number, number] | null) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, g.canvas.width, g.canvas.height);
  g.setTransform(g.canvas.width / W, 0, 0, g.canvas.height / H, 0, 0);
  g.globalAlpha = 1;
  g.drawImage(paper.grain, 0, 0, W, H);
  const k = new Pen(g, calm ? 0 : Math.floor(t * 5) % 4, calm);
  k.base = g.getTransform();
  const f = frameAt(t, small);

  // opening lettering
  const o = 1 - seg(t, 2.95, 3.3);
  if (o > 0) {
    k.group(o, () => {
      const s = small ? 1.12 : 1;
      k.swipe(70, 246, 545 * s, 100 * s, C.hiYellow, seg(t, 0.7, 1.3));
      k.text('DSA,', 76, 200, 150 * s, { p: 0.35 + 0.65 * seg(t, 0, 0.6), w: 15 });
      k.text('the big picture', 76, 326, 84 * s, { p: seg(t, 0.4, 1.5), pen: true, w: 9 });
      k.curve([[80, 362], [300, 354], [612 * s, 364]], { c: C.coral, w: 7, p: seg(t, 1.4, 1.8) });
      k.text('Everyday apps, opened up', 78, 432, 44 * s, { c: '#6d6657', p: seg(t, 1.1, 1.8) });
      k.text('in three minutes.', 78, 486, 44 * s, { c: '#6d6657', p: seg(t, 1.8, 2.2) });
    });
  }

  titles(k, t, small);
  SUMS.forEach(([a, b, s]) => k.group(win(t, a, b, 0.25), () => k.text(s, small ? 640 : 44, small ? 222 : 146, small ? 48 : 38, { p: seg(t, a, a + 0.7), align: small ? 'c' : 'l' })));
  STAMPS.forEach(([a, b, big, sub, c]) => {
    const p = seg(t, a, a + 0.3), wide = Math.max(textW(big, 66), textW(sub, 30)) + 44;
    k.group(Math.min(seg(t, a, a + 0.15), 1 - seg(t, b - 0.3, b)), () => {
      const [ink, hi] = STAMP[c], w = wide;
      k.rect(-w / 2, -58, w, 116, { c: ink, fill: hi, w: 5, r: 18, amp: 1.6 });
      k.text(big, 0, 8, 66, { align: 'c', c: ink, w: 7.5 });
      k.text(sub, 0, 44, 30, { align: 'c', w: 3.2 });
    }, small ? 1130 : N.x - 30 - wide / 2, small ? 250 : 182, (1 + 0.5 * (1 - easeOut(p))) * (small ? 1.15 : 1), 0.05);
  });

  const np = notepad(t);
  if (!small && np > 0) {
    g.save();
    g.translate((1 - np) * 520, 0);
    g.save(); g.shadowColor = 'rgba(80,55,20,0.34)'; g.shadowBlur = 26 * (g.canvas.width / W); g.shadowOffsetX = -6; g.shadowOffsetY = 10;
    g.fillStyle = '#efe3c6'; g.beginPath(); g.roundRect(N.x + 5, N.y + 6, N.w - 1, N.h - 2, 10); g.fill(); g.restore();
    const { i, q } = pageAt(t);
    if (q > 0) {
      page(k, PAGES[i + 1]!, t, paper.sheet);
      // the old page swings up over the rings
      const sy = Math.cos(ease(q) * Math.PI * 0.5);
      g.save();
      g.translate(0, N.y + 14); g.scale(1, Math.max(0.001, sy)); g.translate(0, -N.y - 14);
      page(k, PAGES[i]!, t, paper.sheet);
      g.fillStyle = `rgba(120,90,40,${0.3 * ease(q)})`; g.beginPath(); g.roundRect(N.x, N.y, N.w, N.h, 10); g.fill();
      g.restore();
    } else page(k, PAGES[i]!, t, paper.sheet);
    rings(g);
    g.restore();
  }
  tie(k, t, spot, small);
  if (small) strip(k, t);
  captions(k, t, small ? 640 : f.cx, small);
  k.drawTips();
}
