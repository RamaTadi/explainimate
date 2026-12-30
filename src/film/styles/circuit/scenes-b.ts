import { C, clamp, ease, flash, lin, mix, pop, rnd, route, vis, type Kit, type Pt } from './kit';

const END = 1e9;

/* -------------------------------------------------------- 4 · linked lists */
interface Node { x: number; y: number; v: string; a: string; n: string }
const NW = 224; const NH = 108;
const NODES: Node[] = [
  { x: 64, y: 176, v: '12', a: '$20', n: '$84' },
  { x: 370, y: 390, v: '7', a: '$84', n: '$48' },
  { x: 686, y: 176, v: '31', a: '$48', n: '$96' },
  { x: 992, y: 390, v: '5', a: '$96', n: 'end' },
];
const LINKS: Pt[][] = [0, 1, 2].map((i) => {
  const a = NODES[i]!; const b = NODES[i + 1]!;
  const m = (a.x + NW + b.x) / 2;
  return route([[a.x + NW, a.y + NH / 2], [m, a.y + NH / 2], [m, b.y + NH / 2], [b.x - 8, b.y + NH / 2]], 16);
});

function node(k: Kit, n: Node, p: number, lit: number, color: string = C.cyan) {
  k.at(n.x + NW / 2, n.y + NH / 2, p, () => {
    const x = -NW / 2; const y = -NH / 2;
    k.glow(0, 0, 190, color, lit * 0.4);
    k.chip(x, y, NW, NH, { color: lit > 0.1 ? color : C.muted, glow: 0.4 + lit * 1.3, pin: 28 });
    k.box(x + 98, y + 2, 0.1, NH - 4, { color: C.dim, lw: 2.5, r: 0 });
    k.text(n.v, x + 49, 2, { size: 54, mono: true, color: C.amber, weight: 700, glow: lit * 12 });
    k.text(n.n, x + 161, 2, { size: 42, mono: true, color: n.n === 'end' ? C.muted : C.magenta, weight: 700 });
    k.text(n.a, x + 4, y - 30, { size: 40, mono: true, align: 'left', color: C.cyan, weight: 700 });
  });
}

export function linked(k: Kit, u: number) {
  k.headline(u > 18.65 ? 'Move a song? Just rewire' : 'Linked lists: follow the address', u, 1000);
  k.alpha(vis(u, -1.5, 18.9), () => {
    // Other programs' memory, scattered around
    for (let i = 0; i < 96; i++) {
      const on = rnd(i + 9) > 0.45;
      if (on) k.box(30 + (i % 16) * 77, 124 + Math.floor(i / 16) * 82, 67, 72, { color: C.line, fill: C.panel2, fillAlpha: 0.5, lw: 1.5, r: 8, alpha: 0.32 + 0.08 * Math.sin(k.T * 1.3 + i) });
    }
    const walk = u - 9;
    LINKS.forEach((r, i) => {
      const p = ease(u, 1.8 + i * 1.7, 2.7 + i * 1.7);
      k.trace(r, C.magenta, p, { lw: 5, ends: true, arrow: true });
      k.pulse(r, lin(u, 2 + i * 1.7, 2.9 + i * 1.7), C.magenta, { size: 13 });
      if (u > 7 && u < 9) k.pulse(r, (k.T * 0.8 + i * 0.3) % 1, C.magenta, { size: 8 });
      k.pulse(r, lin(walk, 0.5 + i * 0.75, 1.15 + i * 0.75), C.lime, { size: 15 });
    });
    NODES.forEach((n, i) => {
      const lit = Math.max(flash(u, i === 0 ? 0.4 : 1.1 + i * 1.7, 1.2), i === 0 ? vis(walk, 0, 0.7, 0.2) : i === 3 ? vis(walk, 2.65, 5.8, 0.2) : vis(walk, 0.4 + i * 0.75, 0.6 + (i + 1) * 0.75, 0.15));
      node(k, n, pop(u, -0.5 + i * 0.3, 0.2 + i * 0.3), lit, walk > 0 ? C.lime : C.cyan);
    });
    k.alpha(vis(u, 9, 14.8, 0.4), () => {
      const hops = walk < 1.15 ? 0 : walk < 1.9 ? 1 : walk < 2.65 ? 2 : 3;
      const big = ease(walk, 3.6, 5);
      const n = big > 0 ? Math.round(mix(3, 500, big)) : hops;
      k.rich([['hops: ', C.muted], [String(n), big > 0 ? C.coral : C.lime]], 640, 566, { size: 62, mono: true, weight: 700 });
    });
    k.badge('O(n)', C.coral, pop(u, 12.8, 13.4) * (1 - lin(u, 14.4, 14.8)));
    // Insert at the front
    const ins = u - 14.8;
    if (ins > 0) {
      const nn: Node = { x: 64, y: 428, v: '99', a: '$64', n: '$20' };
      const r: Pt[] = [[226, 428], [226, 294]];
      node(k, nn, pop(ins, 0.1, 0.7), Math.max(flash(ins, 0.4, 1.4), 0.4), C.lime);
      k.trace(r, C.lime, ease(ins, 0.9, 1.5), { lw: 6, arrow: true, ends: true });
      k.pulse(r, lin(ins, 1, 1.6), C.lime, { size: 15 });
      k.text('new first item', 176, 580, { size: 40, color: C.lime, alpha: lin(ins, 0.6, 1) });
      k.badge('O(1)', C.lime, pop(ins, 1.6, 2.2));
    }
  });
  k.alpha(lin(u, 18.5, 19), () => {
    const w = u - 18.9;
    const m = ease(w, 1.3, 2.7);
    const songs: [string, string, string][] = [['Sunrise', C.amber, C.magenta], ['Night drive', C.violet, C.cyan], ['Rain', C.cyan, C.lime], ['Home', C.magenta, C.amber]];
    const slotOf = [0, 1 + m, 2 - m, 3];
    const lift = [0, -Math.sin(m * Math.PI) * 74, Math.sin(m * Math.PI) * 40, 0];
    const px = (s: number) => 74 + s * 302;
    const settled = m >= 1;
    const order = settled ? [0, 2, 1, 3] : [0, 1, 2, 3];
    const linkA = Math.max(1 - lin(w, 1, 1.3), lin(w, 2.7, 3));
    for (let i = 0; i < 3; i++) {
      const r: Pt[] = [[px(i) + 226, 330], [px(i + 1) - 8, 330]];
      k.trace(r, settled ? C.lime : C.magenta, settled ? ease(w, 2.7, 3.2) : 1, { lw: 6, arrow: true, alpha: linkA });
      k.pulse(r, (k.T * 1.1 + i * 0.3) % 1, settled ? C.lime : C.magenta, { alpha: linkA, tail: 50 });
    }
    order.forEach((i) => {
      const [name, a, b] = songs[i]!;
      const x = px(slotOf[i]!); const y = 200 + lift[i]!;
      const act = i === 1 ? vis(w, 0.9, 3.2, 0.3) : 0;
      k.box(x, y, 222, 300, { color: act > 0 ? C.lime : C.line, fill: C.panel2, r: 20, glow: act * 1.4 });
      const g = k.c.createLinearGradient(x, y, x + 200, y + 200);
      g.addColorStop(0, a); g.addColorStop(1, b);
      k.c.fillStyle = g; k.c.beginPath(); k.c.roundRect(x + 14, y + 14, 194, 194, 12); k.c.fill();
      k.ring(x + 111, y + 111, 58, C.bg, 0.75, 16); k.dot(x + 111, y + 111, 15, C.bg, 0.8);
      k.text(name, x + 111, y + 252, { size: 40, max: 198 });
    });
    k.badge('O(1)', C.lime, pop(w, 3.2, 3.8));
  });
  k.captions(u, [
    [-0.6, 4.4, 'Items can live anywhere in memory'],
    [4.4, 9, 'Each one stores the address of the next'],
    [9, 12.4, 'To reach an item, walk the chain'],
    [12.4, 14.8, 'Item 500 means about 500 hops'],
    [14.8, 18.9, 'Adding at the front? One new link'],
    [18.9, END, 'reordering a playlist', true],
  ]);
}

/* ---------------------------------------------------- 5 · stacks and queues */
export function stackQueue(k: Kit, u: number) {
  k.headline(u > 9.05 ? 'Queue: first in, first out' : 'Stack: last in, first out', u);
  k.alpha(vis(u, -1.5, 9.3), () => {
    const acts: [string, string, number, number][] = [['type "hello"', C.cyan, 0.3, END], ['add photo', C.violet, 1.6, 7], ['make it pink', C.magenta, 2.9, 5]];
    // Document
    k.box(64, 130, 540, 330, { color: C.muted, fill: C.panel, r: 20, glow: 0.4 });
    for (let i = 0; i < 3; i++) k.dot(96 + i * 28, 160, 8, [C.coral, C.amber, C.lime][i]!);
    const word = 'hello'.slice(0, Math.floor(lin(u, 0.5, 1.3) * 5.01));
    const pink = lin(u, 3.3, 3.6) * (1 - lin(u, 5.3, 5.6));
    k.text(word, 100, 300, { size: 92, align: 'left', weight: 700, color: C.text });
    k.text(word, 100, 300, { size: 92, align: 'left', weight: 700, color: C.magenta, alpha: pink, glow: 16 });
    if (Math.floor(u * 2) % 2 === 0) k.box(108 + word.length * 45, 262, 4, 78, { color: C.cyan, fill: C.cyan, lw: 0 });
    k.alpha(lin(u, 2, 2.4) * (1 - lin(u, 7.3, 7.6)), () => {
      k.box(382, 212, 186, 186, { color: C.violet, fill: '#241d55', r: 14, glow: 0.8 });
      k.dot(524, 258, 19, C.amber);
      const c = k.c; c.fillStyle = C.violet; c.beginPath(); c.moveTo(392, 388); c.lineTo(448, 290); c.lineTo(490, 350); c.lineTo(516, 318); c.lineTo(558, 388); c.closePath(); c.fill();
    });
    // Ctrl+Z keys
    const press = Math.max(vis(u, 4.7, 5.15, 0.15), vis(u, 6.7, 7.15, 0.15));
    k.alpha(lin(u, 4, 4.4), () => {
      const y = 494 + press * 8;
      k.box(160, y, 170, 92, { color: C.lime, fill: press > 0.2 ? C.lime : C.panel2, fillAlpha: press > 0.2 ? 0.35 : 1, glow: 0.5 + press * 1.5, r: 16, lw: 4 });
      k.box(400, y, 100, 92, { color: C.lime, fill: press > 0.2 ? C.lime : C.panel2, fillAlpha: press > 0.2 ? 0.35 : 1, glow: 0.5 + press * 1.5, r: 16, lw: 4 });
      k.text('Ctrl', 245, y + 47, { size: 48, mono: true }); k.text('+', 365, y + 47, { size: 48, color: C.muted }); k.text('Z', 450, y + 47, { size: 52, mono: true });
    });
    // Stack bay
    k.trace([[720, 170], [720, 590], [1200, 590], [1200, 170]], C.cyan, ease(u, -0.8, 0.4), { lw: 6 });
    acts.forEach(([name, col, a, z], i) => {
      const y = 480 - i * 112;
      const inn = pop(u, a, a + 0.6);
      const out = ease(u, z, z + 0.6);
      const top = i === (u < 1.6 ? 0 : u < 2.9 ? 1 : u < 5 ? 2 : u < 7 ? 1 : 0);
      k.alpha(clamp(inn * 2) * (1 - out), () => {
        const yy = mix(100, y, inn) - out * 150;
        k.box(738 + out * 60, yy, 444, 98, { color: col, fill: C.panel2, r: 14, glow: top ? 1.2 : 0.2, lw: 4 });
        k.text(name, 960 + out * 60, yy + 50, { size: 48, color: C.text });
      });
      k.pulse(route([[604, 300], [662, 300], [662, 118], [960, 118], [960, y]], 16), lin(u, a - 0.35, a + 0.25), col, { size: 13 });
      if (z < END) k.pulse(route([[960, y], [960, 118], [662, 118], [662, 300], [604, 300]], 16), lin(u, z + 0.1, z + 0.7), C.lime, { size: 13 });
    });
    const topY = 530 - (u < 1.6 ? 0 : u < 2.9 ? ease(u, 1.6, 2) : u < 5 ? 1 + ease(u, 2.9, 3.3) : u < 7 ? 2 - ease(u, 5.2, 5.6) : 1 - ease(u, 7.2, 7.6)) * 112;
    k.text('top', 700, topY, { size: 42, align: 'right', color: C.lime, weight: 700, alpha: lin(u, 0.6, 1) });
  });

  k.alpha(lin(u, 8.9, 9.4), () => {
    const w = u - 9.3;
    const serve = [2.2, 3.9, 5.6, 7.3];
    const served = serve.reduce((n, s) => n + ease(w, s, s + 0.7), 0);
    const heat = Math.max(...serve.map((s) => flash(w, s + 0.55, 1)));
    for (const y of [258, 442]) k.trace([[30, y], [992, y]], C.cyan, ease(w, 0, 0.8), { lw: 5 });
    for (let i = 0; i < 24; i++) {
      const x = 40 + ((i * 40 + k.T * 60) % 950);
      k.box(x, 446, 18, 5, { color: C.cyan, fill: C.cyan, lw: 0, r: 2, alpha: 0.4 }); k.box(x, 250, 18, 5, { color: C.cyan, fill: C.cyan, lw: 0, r: 2, alpha: 0.4 });
    }
    for (let i = 8; i >= 0; i--) {
      const slot = i - served;
      const enter = ease(w, 0.1 + i * 0.22, 0.9 + i * 0.22);
      const x = mix(-200, 806 - slot * 184, enter) + Math.max(0, -slot) * 40;
      const a = clamp((x + 60) / 90) * clamp(1 + slot * 1.1);
      const col = [C.amber, C.magenta, C.cyan, C.violet, C.lime][i % 5]!;
      k.alpha(a, () => {
        k.box(x, 286, 162, 128, { color: col, fill: C.panel2, r: 16, glow: i === Math.round(served) ? 1.3 : 0.3, lw: 4 });
        k.text(`${i + 1}`, x + 81, 352, { size: 78, mono: true, color: col, weight: 700 });
      });
    }
    k.glow(1106, 350, 230, C.lime, heat * 0.6);
    k.chip(1010, 220, 200, 262, { color: heat > 0.1 ? C.lime : C.muted, glow: 0.4 + heat * 1.4 });
    // printer face
    k.box(1046, 262, 128, 44, { color: C.muted, fill: C.panel2, r: 8 });
    k.box(1036, 306, 148, 66, { color: C.text, fill: C.panel2, r: 10 });
    k.dot(1162, 328, 7, heat > 0.1 ? C.lime : C.dim);
    const sheet = Math.max(0, ...serve.map((s) => vis(w, s + 0.5, s + 1.5, 0.4)));
    k.box(1056, 360, 108, 14 + sheet * 72, { color: C.text, fill: '#dbe8ff', r: 4, alpha: 0.4 + sheet * 0.6 });
    k.text('back', 130, 516, { size: 44, color: C.muted });
    k.text('front', 888, 516, { size: 44, color: C.lime, weight: 700 });
    const a: Pt[] = [[230, 516], [790, 516]];
    k.trace(a, C.dim, ease(w, 0.6, 1.6), { arrow: true, glow: 0 }); k.pulse(a, (k.T * 0.5) % 1, C.lime, { size: 8 });
  });
  k.captions(u, [
    [-0.6, 4.4, 'You only ever touch the top'],
    [4.4, 9.3, 'undo takes back the newest action', true],
    [9.3, 13.8, 'Whoever arrived first is served first'],
    [13.8, END, 'printers, songs, food orders', true],
  ]);
}

/* ------------------------------------------------------------ 6 · hash maps */
const KEYS: { key: string; val: string; sum: string; total: number; b: number }[] = ['alice', 'brad', 'dana'].map((key, i) => {
  const n = [...key].map((ch) => ch.charCodeAt(0) - 96);
  const total = n.reduce((a, b) => a + b, 0);
  return { key, val: String(i + 1), sum: n.join('+'), total, b: total % 8 };
});

export function hash(k: Kit, u: number) {
  k.headline(u > 12.75 ? 'Your account, among millions' : 'Hash maps: jump to the answer', u, 940);
  k.alpha(vis(u, -1.5, 13), () => {
    const by = (i: number) => 122 + i * 60;
    const runs = [{ i: 0, s: 0.2, look: false }, { i: 1, s: 4, look: false }, { i: 2, s: 6.5, look: false }, { i: 0, s: 9, look: true }];
    const act = runs.filter((r) => u >= r.s).pop() ?? runs[0]!;
    const slow = act.i === 0 && !act.look ? 1 : 0.62;
    const q = (u - act.s) / slow;
    const K = KEYS[act.i]!;
    const col = act.look ? C.lime : C.amber;
    const wire = (b: number): Pt[] => route([[694, 330], [748, 330], [748, by(b) + 26], [812, by(b) + 26]], 14);
    for (let b = 0; b < 8; b++) k.trace(wire(b), C.violet, ease(u, -0.6 + b * 0.06, 0.5 + b * 0.06), { lw: 3, alpha: 0.35, glow: 0.3 });
    k.trace(wire(K.b), col, ease(q, 2.1, 2.6), { lw: 6 });
    for (let b = 0; b < 8; b++) {
      const own = KEYS.findIndex((x) => x.b === b);
      const stored = own >= 0 && u > [3.1, 5.8, 8.3][own]!;
      const lit = b === K.b ? vis(q, 2.55, act.look ? 7 : 4, 0.2) : 0;
      k.text(String(b), 836, by(b) + 28, { size: 40, mono: true, color: C.cyan, weight: 700 });
      k.box(862, by(b), 354, 52, { color: lit > 0.1 ? col : C.line, fill: C.panel, r: 10, glow: lit * 1.5, lw: lit > 0.1 ? 4 : 2.5 });
      if (stored) { const s = KEYS[own]!; k.rich([[s.key, C.text], ['  →  ', C.muted], [s.val, C.amber]], 1039, by(b) + 28, { size: 38, mono: true }); }
    }
    // Key card
    const key = lin(q, 0, 0.3);
    k.box(56, 274, 232, 112, { color: col, fill: C.panel2, r: 18, glow: 0.9, lw: 4, alpha: key });
    k.text(K.key, 172, 332, { size: 58, mono: true, color: col, weight: 700, alpha: key, glow: 8 });
    k.text(act.look ? 'find' : 'save', 172, 236, { size: 44, color: C.muted });
    const inn: Pt[] = [[288, 330], [366, 330]];
    k.trace(inn, C.cyan, 1, { lw: 5, alpha: 0.6 });
    k.pulse(inn, lin(q, 0.35, 0.8), col, { size: 14 });
    // Hash chip with a spinning core
    const work = vis(q, 0.75, 2.2, 0.2);
    k.glow(530, 330, 250, C.magenta, 0.15 + work * 0.4);
    k.chip(380, 218, 300, 224, { color: C.magenta, glow: 0.7 + work, sides: 'all' });
    for (let i = 0; i < 3; i++) {
      const c = k.c; c.save(); c.strokeStyle = [C.magenta, C.violet, C.cyan][i]!; c.lineWidth = 6; c.globalAlpha *= 0.45 + work * 0.55;
      const a0 = k.T * (1.2 + i * 0.7) * (i % 2 ? -1 : 1) + i;
      c.beginPath(); c.arc(530, 302, 36 + i * 14, a0, a0 + 3.6); c.stroke(); c.restore();
    }
    k.at(530, 302, pop(q, 1.7, 2.1), () => k.text(String(K.b), 0, 2, { size: 56, mono: true, weight: 800, glow: 14 }));
    k.text('hash', 530, 408, { size: 42, mono: true, color: C.magenta, weight: 700 });
    k.pulse(wire(K.b), lin(q, 2.1, 2.7), col, { size: 16 });
    k.glow(1039, by(K.b) + 26, 190, col, flash(q, 2.6, 1) * 0.6);
    // Sum
    k.alpha(vis(q, 0.7, 6.2, 0.3) * (act.look ? 0 : 1), () => {
      k.text(`${K.sum} = ${K.total}`, 370, 512, { size: 44, mono: true, max: 640 });
      k.rich([[`${K.total} ÷ 8 leaves `, C.muted], [String(K.b), C.cyan]], 370, 574, { size: 44, mono: true, alpha: lin(q, 1.4, 1.7), max: 640 });
    });
    if (act.look) k.text('no searching at all', 370, 540, { size: 54, color: C.lime, weight: 700, alpha: lin(q, 3.2, 3.7), glow: 10 });
    k.badge('O(1)', C.lime, act.look ? pop(q, 3, 3.6) : 0, 660, 160);
  });
  k.alpha(lin(u, 12.6, 13.1), () => {
    const w = u - 13;
    k.box(64, 140, 380, 440, { color: C.cyan, fill: C.panel, r: 26, glow: 0.7 });
    k.dot(254, 214, 30, C.cyan, 0.9); k.dot(254, 288, 50, C.cyan, 0.9); k.box(190, 284, 130, 70, { color: C.panel, fill: C.panel, lw: 0, r: 0 });
    k.box(100, 312, 308, 72, { color: C.muted, fill: C.panel2, r: 12 });
    k.text('alice'.slice(0, Math.floor(lin(w, 0.2, 0.8) * 5.01)), 122, 350, { size: 44, mono: true, align: 'left' });
    k.box(100, 400, 308, 62, { color: C.muted, fill: C.panel2, r: 12 });
    for (let i = 0; i < Math.floor(lin(w, 0.7, 1.4) * 6.01); i++) k.dot(134 + i * 32, 431, 9, C.text);
    const ok = w > 2.6;
    k.box(100, 484, 308, 72, { color: ok ? C.lime : C.cyan, fill: ok ? C.lime : C.cyan, fillAlpha: 0.28 + flash(w, 1.5, 0.5) * 0.5, r: 14, glow: ok ? 1.2 : 0.4 });
    k.text(ok ? 'Welcome!' : 'Log in', 254, 521, { size: 44, weight: 700 });
    const c = k.c; const base = c.globalAlpha; c.save();
    for (let i = 0; i < 30 * 16; i++) {
      const x = 540 + (i % 30) * 22.6; const y = 142 + Math.floor(i / 30) * 22.6;
      c.globalAlpha = base * (0.28 + 0.3 * (0.5 + 0.5 * Math.sin(k.T * 2 + rnd(i) * 40))) * (ok ? 0.55 : 1);
      c.fillStyle = rnd(i + 5) > 0.85 ? C.violet : '#4b78b8';
      c.fillRect(x, y, 15, 15);
    }
    c.restore();
    const tx = 540 + 21 * 22.6 + 7.5; const ty = 142 + 6 * 22.6 + 7.5;
    const r = route([[444, 520], [496, 520], [496, ty], [tx - 22, ty]], 16);
    k.trace(r, C.lime, ease(w, 1.6, 2.3), { lw: 5 }); k.pulse(r, lin(w, 1.7, 2.4), C.lime, { size: 15 });
    if (w > 2.2) { k.glow(tx, ty, 130, C.lime, 0.5 + 0.2 * Math.sin(k.T * 4)); k.box(tx - 15, ty - 15, 30, 30, { color: C.text, fill: C.lime, r: 5, glow: 2, lw: 4 }); }
    k.rich([['10,000,000 accounts, ', C.muted], ['1 jump', C.lime]], 876, 552, { size: 48, weight: 700, max: 680 });
  });
  k.captions(u, [
    [-0.6, 4.2, 'A hash function turns a name into a number'],
    [4.2, 9, 'The number says which bucket to use'],
    [9, 13, 'Looking it up repeats the same jump'],
    [13, END, 'logging in', true],
  ]);
}

/* ------------------------------------------------------- 7 · trees and graphs */
const TREE: { n: string; x: number; y: number; p: number }[] = [
  { n: 'Home', x: 640, y: 168, p: -1 },
  { n: 'Photos', x: 250, y: 345, p: 0 }, { n: 'Trips', x: 130, y: 530, p: 1 }, { n: 'Pets', x: 370, y: 530, p: 1 },
  { n: 'Work', x: 640, y: 345, p: 0 }, { n: 'CV', x: 640, y: 530, p: 4 },
  { n: 'Music', x: 1030, y: 345, p: 0 }, { n: 'Mix', x: 910, y: 530, p: 6 }, { n: 'Rock', x: 1150, y: 530, p: 6 },
];
/** Depth-first steps as [from, to]; going back up is included. */
const DFS: [number, number][] = [[0, 1], [1, 2], [2, 1], [1, 3], [3, 1], [1, 0], [0, 4], [4, 5], [5, 4], [4, 0], [0, 6], [6, 7], [7, 6], [6, 8]];
const twig = (child: number): Pt[] => {
  const b = TREE[child]!; const a = TREE[b.p]!;
  const m = (a.y + b.y) / 2 + 4;
  return route([[a.x, a.y + 40], [a.x, m], [b.x, m], [b.x, b.y - 40]], 16);
};
const G: Pt[] = [[104, 350], [270, 190], [300, 360], [270, 530], [480, 150], [500, 290], [480, 440], [500, 570], [710, 200], [730, 370], [710, 540], [940, 160], [930, 330], [940, 500], [1160, 340]];
const GE: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 4], [1, 5], [2, 5], [2, 6], [3, 6], [3, 7], [4, 8], [5, 8], [5, 9], [6, 9], [6, 10], [7, 10], [8, 11], [8, 12], [9, 12], [9, 13], [10, 13], [11, 14], [12, 14], [13, 14]];
const DIST: number[] = (() => {
  const d = G.map(() => -1); d[0] = 0;
  const q = [0];
  for (let h = 0; h < q.length; h++) for (const [a, b] of GE) {
    const v = q[h]!;
    const o = a === v ? b : b === v ? a : -1;
    if (o >= 0 && d[o]! < 0) { d[o] = d[v]! + 1; q.push(o); }
  }
  return d;
})();
const WAY = [0, 2, 6, 9, 12, 14];

export function treeGraph(k: Kit, u: number) {
  k.headline(u > 5.95 ? 'Graphs: everything connected' : 'Trees: folders inside folders', u);
  k.alpha(vis(u, -1.5, 6.2, 0.4), () => {
    const t0 = 0.7; const dt = 0.34;
    const seen = TREE.map((_, i) => (i === 0 ? t0 : t0 + (DFS.findIndex((s) => s[1] === i) + 1) * dt));
    for (let i = 1; i < TREE.length; i++) {
      k.trace(twig(i), C.dim, ease(u, -0.7 + i * 0.05, 0 + i * 0.05), { lw: 4, glow: 0 });
      if (u > seen[i]! - dt) k.trace(twig(i), C.lime, lin(u, seen[i]! - dt, seen[i]!), { lw: 5 });
    }
    TREE.forEach((n, i) => {
      const on = u >= seen[i]!;
      const w = i === 0 || n.p === 0 ? 206 : 190;
      k.at(n.x, n.y, pop(u, -0.8 + i * 0.05, -0.2 + i * 0.05), () => {
        k.box(-w / 2 + 8, -52, 66, 30, { color: on ? C.lime : C.cyan, fill: C.panel2, r: 8, lw: 3 });
        k.box(-w / 2, -40, w, 80, { color: on ? C.lime : C.cyan, fill: on ? '#1b2f1c' : C.panel2, r: 14, lw: 4, glow: on ? 0.6 + flash(u, seen[i]!, 1) * 1.5 : 0.2 });
        k.text(n.n, 0, 2, { size: 44, color: on ? C.lime : C.text, weight: 700 });
      });
    });
    DFS.forEach(([a, b], i) => {
      const down = TREE[b]!.p === a;
      const r = down ? twig(b) : [...twig(a)].reverse();
      k.pulse(r, lin(u, t0 + i * dt, t0 + (i + 1) * dt), down ? C.lime : C.amber, { size: 15 });
    });
  });
  k.alpha(lin(u, 5.85, 6.3), () => {
    const w = u - 6.2;
    const lv = 0.68; const s0 = 0.9;
    const cols = [C.text, C.cyan, C.lime, C.amber, C.magenta, C.violet];
    const way = ease(w, 4.9, 6.2);
    k.alpha(1 - way * 0.65, () => {
      GE.forEach(([a, b], i) => {
        const [p, q] = DIST[a]! <= DIST[b]! ? [a, b] : [b, a];
        const r: Pt[] = [G[p]!, G[q]!];
        const s = s0 + DIST[p]! * lv;
        k.trace(r, C.dim, ease(w, 0.02 * i - 0.3, 0.5 + 0.02 * i), { lw: 4, glow: 0 });
        k.trace(r, cols[DIST[q]!]!, lin(w, s, s + lv), { lw: 5, alpha: 0.75 });
        k.pulse(r, lin(w, s, s + lv), cols[DIST[q]!]!, { size: 12, tail: 90 });
      });
    });
    const line = WAY.map((i) => G[i]!);
    k.trace(line, C.lime, way, { lw: 12, glow: 1.4 });
    if (way >= 1) k.pulse(line, (k.T * 0.6) % 1, C.text, { size: 13 });
    G.forEach(([x, y], i) => {
      const d = DIST[i]!;
      const at = s0 + d * lv;
      const on = w >= at;
      const inWay = WAY.includes(i);
      const col = inWay && way > WAY.indexOf(i) / 5.01 ? C.lime : on ? cols[d]! : C.dim;
      k.alpha(inWay ? 1 : 1 - way * 0.6, () => {
        k.ring(x, y, 38 + lin(w, at, at + 0.7) * 44, col, on ? 0.8 * (1 - lin(w, at, at + 0.7)) : 0);
        k.at(x, y, pop(w, 0.02 * i - 0.3, 0.4 + 0.02 * i), () => {
          k.dot(0, 0, 39, C.panel2); k.ring(0, 0, 38, col, 1, 5);
          if (on) k.text(String(d), 0, 2, { size: 46, mono: true, color: col, weight: 700 });
        });
      });
    });
    k.text('you', G[0]![0], G[0]![1] + 70, { size: 42, weight: 700 });
    k.text('home', G[14]![0], G[14]![1] + 70, { size: 42, weight: 700, color: C.lime });
  });
  k.captions(u, [
    [-0.6, 6.2, 'Depth-first: go deep, then come back'],
    [6.2, 10.9, 'Breadth-first: spread out level by level'],
    [10.9, END, 'finding the route home', true],
  ]);
}

/* ----------------------------------------------------------------- 8 · Big-O */
export function bigO(k: Kit, u: number) {
  k.headline('Big-O: how the work grows', u);
  const X = 100; const Y = 566; const W = 640; const H = 420;
  k.box(70, 126, 706, 474, { color: C.cyan, fill: '#061226', r: 24, glow: 0.7 });
  const c = k.c;
  c.save(); c.strokeStyle = C.cyan; c.globalAlpha *= 0.12; c.lineWidth = 2; c.beginPath();
  for (let i = 1; i < 11; i++) { c.moveTo(70 + i * 64, 128); c.lineTo(70 + i * 64, 598); }
  for (let i = 1; i < 8; i++) { c.moveTo(72, 126 + i * 59); c.lineTo(774, 126 + i * 59); }
  c.stroke(); c.restore();
  k.trace([[X, 150], [X, Y], [X + W + 16, Y]], C.muted, ease(u, -0.8, 0), { lw: 4, glow: 0 });
  const p = 0.01 + 0.99 * ease(u, 0, 4.4);
  const n = Math.max(1, Math.round(p * 10));
  const curves: [string, string, (x: number) => number, number][] = [
    ['O(n²)', C.coral, (x) => x * x, n * n],
    ['O(n)', C.amber, (x) => x * 0.32, n],
    ['O(1)', C.lime, () => 0.045, 1],
  ];
  curves.forEach(([name, col, f, steps], i) => {
    const pts: Pt[] = [];
    for (let j = 0; j <= 60; j++) { const x = (j / 60) * p; pts.push([X + x * W, Y - f(x) * H * 0.96]); }
    k.trace(pts, col, 1, { lw: 7, glow: 1.3 });
    const e = pts[pts.length - 1]!;
    k.glow(e[0], e[1], 54, col, 0.9); k.dot(e[0], e[1], 7, C.text);
    const y = 216 + i * 122;
    const a = ease(u, -0.4 + i * 0.25, 0.3 + i * 0.25);
    k.alpha(a, () => {
      k.box(814, y - 50, 402, 104, { color: col, fill: C.panel, r: 16, glow: 0.35 });
      k.text(name, 838, y + 3, { size: 52, mono: true, align: 'left', color: col, weight: 700 });
      k.text(String(steps), 1192, y + 3, { size: 66, mono: true, align: 'right', weight: 700, color: C.text, glow: 6 });
    });
  });
  k.rich([[`${n} item${n === 1 ? '' : 's'}`, C.cyan], [' → steps', C.muted]], 1015, 574, { size: 46, weight: 700 });
  k.captions(u, [
    [-0.6, 3, 'More data: does the work explode?'],
    [3, END, 'Flat is great. Straight is fine. Steep hurts'],
  ]);
}
