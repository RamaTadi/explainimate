import { brace, buddy, burst, hop, icon, stamp } from './doodles';
import { C, clamp, ease, easeOut, lerp, pop, seg, textW, win, type Pen, type Pt } from './pen';

/** A scene draws itself for local time u (seconds since its chapter began; slightly negative while the page turns). */
type Scene = (k: Pen, u: number) => void;
type Cap = [from: number, to: number, text: string];

const MID = 665;

function title(k: Pen, u: number, s: string) {
  const w = textW(s, 62) + 16;
  k.text(s, 96, 92, 62, { p: seg(u, -0.45, 1.1), pen: true, w: 6.4 });
  k.curve([[98, 116], [98 + w * 0.5, 110], [98 + w, 117]], { c: C.coral, w: 6, p: ease(seg(u, 1.1, 1.7)) });
}
function captions(k: Pen, u: number, list: Cap[]) {
  for (const [a, b, s] of list) {
    if (u < a || u > b) continue;
    k.group(1 - seg(u, b - 0.35, b), () => k.text(s, MID, 676, 43, { align: 'c', p: seg(u, a, a + Math.min(1.7, 0.4 + s.length * 0.026)), pen: true }));
  }
}

/* 0-15 s ---------------------------------------------------------------- */
const hook: Scene = (k, u) => {
  k.text('DSA, the [Y:big picture]', MID, 112, 92, { align: 'c', p: lerp(0.415, 1, seg(u, 0.1, 2)), pen: u > 0.05, w: 8.5 });
  // opening hello, also the picture shown before the film starts
  const bye = seg(u, 1.7, 2.6);
  buddy(k, 350 - ease(bye) * 520, 590, 3, { t: u, wave: u, walk: bye ? u * 1.6 : undefined, look: bye ? -1 : 1 }, 1 - seg(u, 2.5, 2.6));
  k.group(1 - seg(u, 1.6, 1.95), () => {
    k.text("Hi, I'm Bit!", 940, 330, 76, { align: 'c', c: C.blue, w: 7.5 });
    k.text('Let me draw it', 940, 480, 58, { align: 'c' }); k.text('for you.', 940, 550, 58, { align: 'c' });
    k.curve([[760, 358], [940, 350], [1120, 360]], { c: C.amber, w: 6 });
  });
  const taps = [4.2, 5.5, 6.8, 8.1];
  // phone
  k.rect(552, 176, 226, 408, { w: 6.5, r: 30, fill: C.white, p: ease(seg(u, 1.9, 3.1)) });
  k.line(636, 200, 694, 200, { w: 6, c: C.soft, p: seg(u, 2.9, 3.2) });
  for (let i = 0; i < 4; i++) {
    const x = 610 + (i % 2) * 110, y = 278 + Math.floor(i / 2) * 116, at = taps[i]!;
    const press = win(u, at - 0.15, at + 0.45, 0.2);
    k.group(pop(seg(u, 2.9 + i * 0.15, 3.4 + i * 0.15)), () => {
      k.rect(-40, -40, 80, 80, { w: 5, r: 18, hatch: [C.hiBlue, C.hiPurple, C.hiGreen, C.hiPink][i], c: [C.blue, C.purple, C.green, C.coral][i], seed: 8 });
      k.group(1, () => ([icon.undo, icon.music, icon.lock, icon.pin][i]!)(k, 1), 0, 0, 0.52);
    }, x, y, 1 - press * 0.14);
    const q = seg(u, at, at + 0.8);
    if (q > 0 && q < 1) for (const d of [0, 0.25]) k.circle(x, y, 44 + 40 * easeOut(clamp(q - d)), { c: C.amber, w: 5, a: 1 - q });
  }
  k.group(seg(u, 3.4, 3.8), () => { k.rect(576, 460, 178, 46, { c: C.soft, w: 4, r: 20 }); k.group(1, () => icon.search(k, 1, C.soft), 602, 484, 0.32); });
  k.line(630, 556, 700, 556, { w: 6, c: C.soft, p: seg(u, 3.1, 3.4) });
  // what each tap really is
  const info: [string, string, number, number, Pt[], string, string][] = [
    ['tap undo', 'a stack', 120, 190, [[560, 262], [500, 236], [432, 256]], C.hiBlue, C.blue],
    ['next song', 'a linked list', 900, 190, [[772, 262], [830, 236], [890, 256]], C.hiPurple, C.purple],
    ['log in', 'a hash map', 120, 400, [[560, 408], [500, 440], [432, 466]], C.hiGreen, C.green],
    ['find a route', 'a graph', 900, 400, [[772, 408], [830, 440], [890, 466]], C.hiPink, C.coral],
  ];
  info.forEach(([a, b, x, y, path, bg, c], i) => {
    const at = taps[i]!;
    k.arrow(path, { c, w: 5, p: seg(u, at + 0.1, at + 0.6) });
    k.sticky(x, y, 302, 138, bg, seg(u, at + 0.35, at + 0.75), [-0.035, 0.03, 0.025, -0.03][i]!, () => {
      k.text(a, 151, 60, 42, { align: 'c', p: seg(u, at + 0.55, at + 1), c: C.soft });
      k.text(b, 151, 113, 50, { align: 'c', p: seg(u, at + 0.85, at + 1.5), c });
    });
  });
  const inn = easeOut(seg(u, 10, 11.2));
  buddy(k, lerp(-80, 480, inn), 632, 0.92, { walk: u < 11.2 ? u * 2 : undefined, wave: u > 11.2 ? u : undefined, t: u }, seg(u, 10, 10.1));
  captions(k, u, [[2.4, 6, 'Every tap on your phone...'], [6.2, 10.4, '...is a [Y:data structure] at work.'], [10.8, 16, 'Just boxes, arrows and a few good ideas.']]);
};

/* 15-40 s --------------------------------------------------------------- */
const ram: Scene = (k, u) => {
  title(k, u, 'RAM: a row of numbered boxes');
  const X = 101, BW = 142, Y = 182, BH = 128;
  for (let i = 0; i < 8; i++) {
    const a = 0.9 + i * 0.32, x = X + i * BW;
    const on = i === 2 && u > 7 && u < 15.2;
    const four = i >= 4 ? seg(u, 15.6 + (i - 4) * 0.4, 16.2 + (i - 4) * 0.4) : 0;
    k.rect(x, Y, BW - 12, BH, { w: 5.5, p: seg(u, a, a + 0.6), fill: C.white, hatch: four ? C.hiPurple : on ? C.hiOrange : undefined, hp: four || seg(u, 7, 7.7), c: four ? C.purple : on ? C.amber : C.ink, seed: i * 3 + 2 });
    k.text('$' + i, x + 65, Y + BH + 46, 42, { align: 'c', c: C.blue, p: seg(u, a + 1.6, a + 2) });
    if (i < 4 && i !== 2) k.group(0.4 * seg(u, a + 0.6, a + 1), () => { for (const d of [0, 14, 28]) k.line(x + 40, Y + 34 + d, x + 90, Y + 34 + d, { c: C.soft, w: 4 }); k.circle(x + 106, Y + 96, 6, { c: C.soft, w: 4 }); });
  }
  // the pointer that reads addresses, then settles at $2
  const px = u < 5 ? lerp(0, 7, ease(seg(u, 3.6, 5))) : lerp(7, 2, ease(seg(u, 5.2, 6.4)));
  k.group(win(u, 3.5, 7.2, 0.3), () => { k.arrow([[X + 65 + px * BW, 470], [X + 65 + px * BW, 374]], { c: C.blue, w: 7, head: 24 }); k.text('address', X + 65 + px * BW, 522, 44, { c: C.blue, align: px > 6.3 ? 'r' : 'c' }); });
  k.text('a', X + 2 * BW + 65, Y + 88, 84, { align: 'c', c: C.amber, p: seg(u, 6.6, 7.2) });
  // one byte opened up
  const by = 1 - seg(u, 14.7, 15.2);
  k.group(by, () => {
    k.line(X + 2 * BW, 368, 176, 432, { c: C.purple, w: 4, p: seg(u, 7.4, 8), a: 0.6 });
    k.line(X + 3 * BW - 12, 368, 906, 432, { c: C.purple, w: 4, p: seg(u, 7.4, 8), a: 0.6 });
    k.rect(168, 434, 746, 116, { c: C.purple, w: 6, p: ease(seg(u, 7.7, 8.8)), fill: '#f3eaff', r: 14 });
    [0, 1, 1, 0, 0, 0, 0, 1].forEach((b, i) => {
      const a = 8.6 + i * 0.13, f = 10.2 + i * 0.28, flip = seg(u, f, f + 0.3), v = flip > 0.5 ? b : 0;
      k.group(seg(u, a, a + 0.3), () => {
        k.rect(-37, -40, 74, 80, { w: 4.5, r: 8, fill: v ? '#ffe9b8' : C.white, c: v ? C.amber : C.soft, seed: i + 5 });
        k.text(String(v), 0, 20, 58, { align: 'c', c: v ? C.amber : C.soft, a: 0.25 + Math.abs(flip - 0.5) * 1.5 });
      }, 225 + i * 90, 492 - Math.sin(flip * Math.PI) * 12);
    });
    k.text('[p:1 byte]', 938, 484, 56, { p: seg(u, 9.6, 10.2) });
    k.text('= 8 bits', 938, 540, 46, { p: seg(u, 10, 10.6) });
    buddy(k, 1170, 566, 0.9, { t: u, up: u > 12.6, look: -1, tint: C.hiPurple, wave: u > 12.6 ? undefined : u }, seg(u, 9, 9.4));
  });
  // one integer = four bytes
  k.group(1 - seg(u, 20.2, 20.7), () => {
    brace(k, X + 4 * BW + 4, X + 8 * BW - 16, 372, C.purple, seg(u, 17.2, 17.9));
    k.text('one whole number = 4 bytes', X + 6 * BW - 6, 468, 48, { align: 'c', c: C.purple, p: seg(u, 17.7, 18.7) });
    k.text('4 × 8 = 32 bits', X + 6 * BW - 6, 540, 48, { align: 'c', p: seg(u, 18.7, 19.4) });
    buddy(k, 176, 560, 1.15, { t: u, wave: u }, seg(u, 15.6, 16));
    k.text('97 is easy.', 272, 470, 42, { c: C.soft, p: seg(u, 16, 16.5) });
    k.text('How about 2026?', 272, 522, 42, { c: C.soft, p: seg(u, 16.4, 17.2) });
  });
  k.text('2026', X + 6 * BW - 6, Y + 92, 88, { align: 'c', c: C.amber, p: seg(u, 17, 17.7), w: 9 });
  // browser tabs filling memory
  const tabs = Math.floor(seg(u, 20.8, 23.8) * 40);
  k.group(seg(u, 20.6, 21), () => {
    k.rect(110, 400, 560, 190, { w: 5.5, r: 12, fill: C.white, p: seg(u, 20.6, 21.3) });
    for (let i = 0; i < Math.min(10, Math.ceil(tabs / 4)); i++) k.rect(122 + i * 53, 412, 48, 34, { w: 4, r: 8, c: C.blue, hatch: [C.hiBlue, C.hiPink, C.hiYellow, C.hiGreen][i % 4], hp: 1, seed: i });
    k.line(112, 452, 668, 452, { w: 4, p: seg(u, 21, 21.4) });
    k.text(tabs + ' tabs open', 390, 544, 60, { align: 'c' });
    k.text('memory used', 740, 440, 42, { c: C.soft, p: seg(u, 21, 21.5) });
    const full = tabs / 40, c = full > 0.85 ? C.coral : full > 0.5 ? C.amber : C.green;
    k.rect(740, 466, 460, 68, { w: 5.5, r: 14, fill: C.white, p: seg(u, 21, 21.6) });
    if (full > 0.02) k.rect(748, 474, 444 * full, 52, { w: 0, r: 8, hatch: c, hp: 1, seed: 2 });
    k.text('Phew, nearly full!', 1200, 588, 42, { align: 'r', c: C.coral, p: seg(u, 23.6, 24.4) });
  });
  captions(k, u, [
    [1.4, 6.4, 'Like lockers in a very long hallway.'], [6.7, 14.6, 'Each box holds [Y:one byte]: eight tiny on/off switches.'],
    [15.2, 20.2, 'A bigger number needs four boxes in a row.'], [20.6, 26, 'That is why 40 open tabs slow a laptop down.'],
  ]);
};

/* 40-65 s --------------------------------------------------------------- */
const arrays: Scene = (k, u) => {
  title(k, u, 'Arrays: side by side');
  const vals = [5, 2, 9, 4, 7, 1], X = 152, BW = 172, Y = 214, BH = 112;
  k.group(1 - seg(u, 16.6, 17.1), () => {
    vals.forEach((v, i) => {
      const a = 0.9 + i * 0.3, x = X + i * BW, hit = i === 4 ? seg(u, 13.4, 14) : 0;
      k.text(String(i), x + BW / 2, Y - 18, 44, { align: 'c', c: C.blue, p: seg(u, a + 0.5, a + 0.8) });
      k.rect(x, Y, BW, BH, { w: 5.5, r: 6, p: seg(u, a, a + 0.6), fill: C.white, hatch: hit ? C.hiGreen : undefined, hp: hit, seed: i * 2 + 1 });
      k.text(String(v), x + BW / 2, Y + 80, 76, { align: 'c', c: C.amber, p: seg(u, a + 0.6, a + 1), w: 7.5 });
      k.text('$' + (40 + i * 4), x + BW / 2, Y + BH + 48, 42, { align: 'c', c: C.purple, p: seg(u, a + 1.8, a + 2.3) });
      if (i < 5) {
        const q = seg(u, 4.2 + i * 0.34, 5 + i * 0.34), cx = x + BW / 2;
        k.arrow([[cx + 8, 390], [cx + BW / 2, 420], [cx + BW - 10, 392]], { c: C.purple, w: 4.5, p: q, head: 15 });
        k.text('+4', cx + BW / 2, 458, 38, { align: 'c', c: C.purple, p: seg(q, 0.6, 1) });
      }
    });
    // Bit jumps straight to index 4
    const j = ease(seg(u, 12.4, 13.5)), to: Pt = [X + 4.5 * BW, Y + 4];
    if (u < 12.4) {
      buddy(k, 170, 600, 1.05, { t: u, wave: u > 9.6 ? undefined : u, up: false }, seg(u, 7, 7.4));
      k.text('Where is item [b:4]?', 250, 556, 52, { p: seg(u, 7.4, 8.2), a: 1 - seg(u, 9.6, 9.95) });
    } else {
      const [bx, by] = hop([170, 600], to, 130, j);
      buddy(k, bx, by, lerp(1.05, 0.8, j), { t: u, up: j < 1 || u > 14, mood: 'wow' });
    }
    burst(k, X + 4.5 * BW, Y + BH / 2, 96, seg(u, 13.5, 14.3), C.green);
    k.group(seg(u, 10, 10.1), () => {
      k.text('start + [b:i] × [p:size]', 268, 530, 54, { p: seg(u, 10, 11) });
      k.text('40 + [b:4] × [p:4] = [Y:$56]', 268, 600, 54, { p: seg(u, 11, 12.3) });
    });
    stamp(k, 1070, 552, 'O(1)', '', C.green, C.hiGreen, seg(u, 14.2, 15.2));
  });
  // a photo is an array
  k.group(seg(u, 16.9, 17.2), () => {
    const N = 14, M = 9, S = 38, PX = 104, PY = 172;
    k.rect(PX - 10, PY - 10, N * S + 20, M * S + 20, { w: 6, fill: C.white, p: seg(u, 17, 17.8), r: 4 });
    const g = k.ctx;
    for (let r = 0; r < M; r++) for (let c = 0; c < N; c++) {
      const q = easeOut(seg(u, 17.5 + (r + c) * 0.075, 17.9 + (r + c) * 0.075));
      if (!q) continue;
      const sun = Math.hypot(c - 9.6, r - 2.7) < 1.7, hill = r > 6.2 - 2.4 * Math.exp(-((c - 3.5) ** 2) / 6) - 1.2 * Math.exp(-((c - 11) ** 2) / 5), sea = r >= 7;
      g.fillStyle = sea ? (c + r) % 3 ? '#5b9be8' : '#86b9f3' : hill ? (c % 2 ? '#3f9d6d' : '#55b181') : sun ? '#ffd23e' : ['#ffb38a', '#ffc199', '#ffcfa6', '#ffdcb5', '#ffe6c4', '#ffeccf', '#ffeccf'][r] ?? '#ffeccf';
      const z = (S - 3) * q;
      g.fillRect(PX + c * S + (S - z) / 2, PY + r * S + (S - z) / 2, z, z);
    }
    const ax = PX + 3.5 * S, ay = PY + 0.5 * S, bx = PX + 9.5 * S, by = PY + 7.5 * S;
    k.circle(ax, ay, 27, { c: C.ink, w: 6, p: seg(u, 19.6, 20.1) });
    k.circle(bx, by, 27, { c: C.ink, w: 6, p: seg(u, 21, 21.5) });
    k.text('[b:pixel 3]', 760, 232, 54, { p: seg(u, 19.8, 20.4) });
    k.group(1, () => { icon.watch(k, seg(u, 20.2, 20.7)); }, 790, 292, 0.8);
    k.text('1 jump', 842, 312, 54, { c: C.green, p: seg(u, 20.5, 21) });
    k.text('[b:pixel 1,000,000]', 760, 420, 54, { p: seg(u, 21.2, 22) });
    k.group(1, () => { icon.watch(k, seg(u, 21.8, 22.3)); }, 790, 480, 0.8);
    k.text('1 jump', 842, 500, 54, { c: C.green, p: seg(u, 22.1, 22.6) });
    k.text('[Y:Same time!]', 1000, 584, 58, { align: 'c', p: seg(u, 22.8, 23.5) });
    k.text('a photo = one long array', PX + N * S / 2, 584, 42, { align: 'c', c: C.soft, p: seg(u, 18.6, 19.5) });
  });
  captions(k, u, [
    [1.5, 7, 'Items sit in neighbouring boxes, evenly spaced.'], [7.3, 13.4, 'So we can [Y:calculate] where any item lives.'],
    [13.8, 16.9, 'No searching. One jump: constant time.'], [17.3, 26, 'First pixel or millionth pixel, it costs the same.'],
  ]);
};

/* 65-90 s --------------------------------------------------------------- */
const growing: Scene = (k, u) => {
  title(k, u, 'Growing arrays');
  const vals = [5, 2, 9, 4], BW = 118, BH = 96, X = 214, Y1 = 206, Y2 = 424;
  k.group(1 - seg(u, 13.2, 13.7), () => {
    k.text('old', 104, 268, 44, { c: C.soft, p: seg(u, 1, 1.4) });
    const gone = seg(u, 11.4, 12.2);
    k.group(1 - gone * 0.6, () => {
      for (let i = 0; i < 4; i++) k.rect(X + i * BW, Y1, BW, BH, { w: 5.5, r: 6, fill: C.white, p: seg(u, 0.7 + i * 0.15, 1.2 + i * 0.15), hatch: C.hiPink, hp: seg(u, 5, 5.8), seed: i + 1 });
      vals.forEach((v, i) => {
        const d = ease(seg(u, 1.9 + i * 0.5, 2.4 + i * 0.5));
        if (d) k.text(String(v), X + (i + 0.5) * BW, lerp(130, Y1 + 70, d), 66, { align: 'c', c: C.amber, a: d, w: 7 });
      });
    });
    k.line(X - 20, Y1 + BH + 14, X + 4 * BW + 20, Y1 - 14, { c: C.coral, w: 8, p: gone });
    k.text('new', 100, 486, 44, { c: C.green, p: seg(u, 6.4, 6.8) });
    for (let i = 0; i < 8; i++) k.rect(X + i * BW, Y2, BW, BH, { w: 5.5, r: 6, c: C.green, fill: C.white, p: seg(u, 6.2 + i * 0.16, 6.8 + i * 0.16), seed: i + 1 });
    k.text('twice as big', X + 6 * BW, Y2 + 144, 46, { align: 'c', c: C.green, p: seg(u, 7.4, 8.1) });
    vals.forEach((v, i) => {
      const q = seg(u, 8 + i * 0.6, 8.7 + i * 0.6), e = ease(q);
      if (!q) return;
      const cx = X + (i + 0.5) * BW;
      k.arrow([[cx, Y1 + BH + 14], [cx + 16, (Y1 + BH + Y2) / 2], [cx, Y2 - 12]], { c: C.purple, w: 4.5, p: q, head: 15 });
      k.text(String(v), cx, lerp(Y1, Y2, e) + 70, 66, { align: 'c', c: C.amber, w: 7 });
    });
    // the new item: arrives, does not fit, waits, drops in
    const arrive = easeOut(seg(u, 4, 4.7)), drop = ease(seg(u, 11, 11.7));
    const [nx, ny] = hop([lerp(1330, 890, arrive), 210], [X + 4.5 * BW, Y2 + 48], 40, drop);
    k.group(seg(u, 4, 4.1), () => {
      buddy(k, lerp(1330, 890, arrive), 356, 1.05, { t: u, look: -1, up: true, walk: arrive < 1 ? u * 2 : undefined, mood: u > 4.8 && u < 7.6 ? 'wow' : 'smile', tint: C.hiBlue });
      k.rect(nx - 42, ny - 42, 84, 84, { w: 5, r: 10, fill: '#fff3cf', c: C.amber, a: 1 - drop });
      k.text('7', nx, ny + 22, 66, { align: 'c', c: C.amber, w: 7 });
    });
    k.group(win(u, 4.8, 8, 0.3), () => { k.text('No room!', 1100, 262, 56, { align: 'c', c: C.coral, p: seg(u, 4.8, 5.4) }); });
    burst(k, X + 4.5 * BW, Y2 + 48, 70, seg(u, 11.7, 12.4), C.green);
  });
  // cost chart
  const cost = [1, 2, 3, 1, 5, 1, 1, 1, 9, 1, 1, 1, 1, 1, 1, 1], base = 566, BX = 110, S = 43, UH = 36;
  k.group(seg(u, 13.5, 13.9), () => {
    k.text('writes for each add', 110, 178, 46, { p: seg(u, 13.6, 14.5) });
    k.line(100, base + 3, BX + 16 * S + 12, base + 3, { w: 5, p: seg(u, 13.8, 14.5) });
    cost.forEach((c, i) => {
      const q = pop(seg(u, 14.4 + i * 0.24, 14.9 + i * 0.24)), big = c > 1, h = Math.max(1, c * UH * q);
      if (q <= 0) return;
      k.rect(BX + i * S, base - h, S - 9, h, { w: 4.5, r: 4, c: big ? C.coral : C.green, hatch: big ? C.hiPink : C.hiGreen, hp: 1, seed: i });
      if (big) k.text(String(c), BX + i * S + 17, base - h - 14, 40, { align: 'c', c: C.coral, a: clamp(q) });
    });
    const lp = ease(seg(u, 18.8, 19.8));
    k.line(100, base - 2 * UH, BX + 16 * S + 12, base - 2 * UH, { c: C.amber, w: 6, p: lp });
    k.text('average: about 2', 556, base - 2 * UH - 22, 42, { c: C.amber, p: seg(u, 19.5, 20.2) });
    k.text('31 writes ÷ 16 adds', 505, 236, 44, { p: seg(u, 18.6, 19.5) });
    // endless feed
    k.rect(944, 150, 230, 410, { w: 6.5, r: 28, fill: C.white, p: seg(u, 14, 15) });
    const g = k.ctx;
    k.group(seg(u, 14.8, 15.2), () => {
      g.save(); g.beginPath(); g.rect(956, 176, 206, 360); g.clip();
      const sc = Math.max(0, u - 15) * 62;
      for (let i = Math.floor(sc / 116) - 1; i < sc / 116 + 4; i++) {
        if (i < 0) continue;
        const y = 184 + i * 116 - sc, tint = [C.hiBlue, C.hiPink, C.hiYellow, C.hiGreen, C.hiPurple][i % 5]!;
        k.rect(966, y, 186, 104, { w: 4, r: 10, c: C.soft, seed: i, hatch: tint, hp: 1 });
        k.circle(990, y + 24, 11, { w: 4, fill: C.white }); k.line(1012, y + 24, 1090, y + 24, { w: 5 });
        k.line(984, y + 56, 1132, y + 56, { w: 4, c: C.soft }); k.line(984, y + 78, 1090, y + 78, { w: 4, c: C.soft });
      }
      g.restore();
    });
    k.text('your feed', 1059, 610, 42, { align: 'c', c: C.soft, p: seg(u, 15.4, 16) });
  });
  k.group(seg(u, 20.6, 20.7), () => { stamp(k, 684, 344, 'O(1)', '', C.green, C.hiGreen, seg(u, 20.6, 21.6), 78); });
  captions(k, u, [
    [1.2, 4.4, 'A plain array has a fixed number of boxes.'], [4.7, 7.8, 'One more item? It does not fit.'], [8, 13.2, 'Get double the space and [Y:copy everything over].'],
    [13.8, 18.4, 'Copying is slow, but it happens rarely...'], [18.7, 26, '...so adding stays fast. That is [Y:amortized O(1)].'],
  ]);
};

/* 90-115 s -------------------------------------------------------------- */
const linked: Scene = (k, u) => {
  title(k, u, 'Linked lists: a treasure hunt');
  const nodes: [number, number, string, string, string][] = [
    [112, 226, '3', '$12', '$80'], [420, 384, '8', '$80', '$36'], [720, 204, '5', '$36', '$64'], [1010, 390, '1', '$64', 'end'],
  ];
  const links: Pt[][] = [
    [[292, 276], [366, 292], [430, 372]], [[602, 428], [656, 338], [712, 264]], [[902, 256], [1000, 284], [1124, 378]],
  ];
  const walk = seg(u, 11, 16.2) * 3, at = Math.min(2, Math.floor(walk)), fr = ease(clamp((walk - at - 0.15) / 0.7));
  k.group(1 - seg(u, 19.8, 20.3), () => {
    nodes.forEach(([x, y, v, ad, nx], i) => {
      const a = 0.9 + i * 0.75, seen = u > 11 && (walk >= i - 0.15), q = seg(u, a, a + 0.7);
      k.rect(x, y, 182, 100, { w: 5.5, r: 10, fill: C.white, p: q, hatch: seen ? C.hiYellow : undefined, hp: seen ? 1 : 0, seed: i + 2 });
      k.line(x + 82, y + 2, x + 82, y + 98, { w: 4, p: seg(q, 0.6, 1) });
      k.text(v, x + 42, y + 72, 66, { align: 'c', c: C.amber, p: seg(u, a + 0.5, a + 0.9), w: 7 });
      k.text(ad, x + 42, y + 144, 42, { align: 'c', c: C.purple, p: seg(u, a + 0.7, a + 1.1) });
      k.text(nx, x + 132, y + 65, 42, { align: 'c', c: i < 3 ? C.blue : C.soft, p: seg(u, 5 + i * 0.9, 5.5 + i * 0.9) });
      const l = links[i];
      if (l) k.arrow(l, { c: C.blue, w: 6, p: ease(seg(u, 5.4 + i * 0.9, 6.3 + i * 0.9)), head: 24 });
    });
    // Bit walks the chain
    const pos = nodes.map(([x, y]): Pt => [x + 58, y + 2]);
    const a = pos[at]!, b = pos[at + 1]!;
    const [bx, by] = u < 11 ? hop(pos[0]!, pos[0]!, 40, seg(u, 10, 10.6)) : hop(a, b, 70, fr);
    buddy(k, bx, by, 0.8, { t: u, up: fr > 0.05 && fr < 0.95, mood: u > 16 && u < 17 ? 'smile' : undefined }, seg(u, 9.7, 10));
    const steps = u < 11 ? 0 : Math.min(3, at + (fr >= 0.95 ? 1 : 0));
    k.group(win(u, 10.6, 16.9, 0.4), () => k.text('steps: ' + steps, 120, 560, 60, { c: C.coral }));
    k.text('O(n)', 1160, 246, 80, { align: 'c', c: C.coral, p: seg(u, 16, 16.6) });
    k.curve([[1080, 268], [1160, 262], [1244, 270]], { c: C.coral, w: 6, p: seg(u, 16.5, 16.8) });
    // instant insert at the front
    k.group(seg(u, 16.9, 17), () => {
      k.rect(112, 470, 182, 100, { w: 5.5, r: 10, c: C.green, fill: C.white, hatch: C.hiGreen, p: seg(u, 16.9, 17.6), seed: 8 });
      k.line(194, 472, 194, 568, { c: C.green, w: 4, p: seg(u, 17.3, 17.6) });
      k.text('6', 154, 542, 66, { align: 'c', c: C.amber, p: seg(u, 17.4, 17.7), w: 7 });
      k.text('$12', 244, 535, 42, { align: 'c', c: C.blue, p: seg(u, 17.6, 17.9) });
      k.arrow([[270, 464], [286, 412], [250, 334]], { c: C.green, w: 6, p: seg(u, 17.9, 18.5), head: 24 });
      k.text('new front: one arrow, [g:O(1)]', 330, 592, 52, { p: seg(u, 18.2, 19.2) });
    });
  });
  // playlist
  k.group(seg(u, 20.2, 20.6), () => {
    const names = ['Sunrise', 'Rainy day', 'Slow bus', 'Dance!'], tints = [C.hiYellow, C.hiBlue, C.hiPurple, C.hiPink];
    const mv = ease(seg(u, 22.2, 23.4));
    const slot = [0, lerp(1, 2, mv), lerp(2, 3, mv), lerp(3, 1, mv)];
    const sx = (s: number) => 104 + s * 294;
    [0, 1, 2].forEach((s) => k.arrow([[sx(s) + 242, 376], [sx(s) + 266, 366], [sx(s) + 288, 376]], { c: C.blue, w: 6, p: seg(u, 21 + s * 0.2, 21.4 + s * 0.2) * (1 - win(u, 22.2, 23.6, 0.25)), head: 17 }));
    [0, 1, 2, 3].forEach((i) => {
      const lift = i === 3 ? Math.sin(mv * Math.PI) : 0;
      k.sticky(sx(slot[i]!), 254 - lift * 96, 234, 232, tints[i]!, seg(u, 20.3 + i * 0.15, 20.7 + i * 0.15), lift * -0.08 + (i % 2 ? 0.015 : -0.015), () => {
        k.group(1, () => icon.music(k, seg(u, 20.7 + i * 0.15, 21.3 + i * 0.15)), 117, 88, 0.95 + (i === 3 && u > 23.5 ? Math.sin(u * 7) * 0.05 : 0));
        k.text(names[i]!, 117, 196, 42, { align: 'c', p: seg(u, 20.8 + i * 0.15, 21.4 + i * 0.15) });
      });
    });
    k.text('Move a song = change a few arrows', MID, 572, 50, { align: 'c', c: C.blue, p: seg(u, 23, 24.2) });
  });
  captions(k, u, [
    [1.2, 5, 'Each item can live anywhere in memory.'], [5.2, 10, 'It keeps a [Y:pointer]: the address of the next one.'], [10.3, 16.6, 'To reach the last item, follow every link.'],
    [16.9, 20, 'But adding at the front is instant.'], [20.4, 26, 'A playlist is a chain of songs.'],
  ]);
};

/* 115-135 s ------------------------------------------------------------- */
const stackQueue: Scene = (k, u) => {
  k.group(1 - seg(u, 9.2, 9.6), () => title(k, u, 'Stacks: last in, first out'));
  title(k, u - 9.95, 'Queues: first in, first out');
  k.group(1 - seg(u, 9.2, 9.7), () => {
    const acts: [string, string, number, number][] = [['draw house', C.hiBlue, 1.6, 99], ['add sun', C.hiYellow, 3, 7.9], ['scribble', C.hiPink, 4.4, 6.5]];
    // open-topped tray
    k.poly([[138, 268], [138, 574], [492, 574], [492, 268]], { w: 7, p: seg(u, 0.8, 1.6) });
    acts.forEach(([s, bg, a, out], i) => {
      const inn = ease(seg(u, a, a + 0.55)), off = ease(seg(u, out, out + 0.7));
      if (!inn || off >= 1) return;
      const y = lerp(120, 484 - i * 92, inn) - off * 170;
      k.sticky(155 + off * 60, y, 320, 80, bg, clamp(inn * 3), 0.015 * (i - 1) + off * 0.3, () => k.text(s, 160, 56, 48, { align: 'c' }));
    });
    const top = u > 8.6 ? 0 : u > 7.2 ? 1 : u > 4.9 ? 2 : u > 3.5 ? 1 : 0;
    k.group(seg(u, 5, 5.4), () => { k.arrow([[590, 524 - top * 92], [512, 524 - top * 92]], { c: C.coral, w: 6 }); k.text('top', 600, 538 - top * 92, 46, { c: C.coral }); });
    // the drawing being edited
    k.rect(706, 160, 480, 330, { w: 6, r: 8, fill: C.white, p: seg(u, 0.9, 1.8) });
    const h = seg(u, 2, 3);
    k.poly([[790, 450], [790, 330], [960, 330], [960, 450], [790, 450]], { c: C.blue, w: 6, p: seg(h, 0, 0.5) });
    k.poly([[768, 334], [875, 240], [982, 334]], { c: C.coral, w: 7, p: seg(h, 0.4, 0.8) });
    k.rect(852, 380, 46, 70, { c: C.blue, w: 5, p: seg(h, 0.7, 1), r: 3 });
    k.line(722, 452, 1168, 452, { c: C.green, w: 6, p: seg(h, 0.5, 1) });
    k.group(1 - seg(u, 7.9, 8.4), () => {
      k.circle(1090, 236, 32, { c: C.amber, w: 6, hatch: C.hiYellow, p: seg(u, 3.4, 3.9) });
      for (let i = 0; i < 8; i++) { const q = i * 0.785 + u * 0.25; k.line(1090 + Math.cos(q) * 44, 236 + Math.sin(q) * 44, 1090 + Math.cos(q) * 60, 236 + Math.sin(q) * 60, { c: C.amber, w: 5, p: seg(u, 3.8, 4.1) }); }
    });
    k.curve([[760, 220], [880, 400], [860, 210], [1000, 420], [980, 220], [1110, 410], [1130, 300]], { c: C.ink, w: 9, p: seg(u, 4.8, 5.4) * (1 - seg(u, 6.5, 7)) });
    const press = Math.max(win(u, 6.3, 6.8, 0.15), win(u, 7.7, 8.2, 0.15));
    k.group(seg(u, 5.6, 6), () => {
      k.rect(-150, -40, 300, 76, { w: 5.5, r: 16, fill: press > 0.3 ? '#ffe9b8' : C.white, c: C.blue });
      k.group(1, () => icon.undo(k, 1), -98, 0, 0.55); k.text('Ctrl + Z', 24, 16, 46, { align: 'c', c: C.blue });
    }, 946, 552 + press * 6, 1 - press * 0.05);
  });
  k.group(seg(u, 9.5, 9.7), () => {
    // food counter
    k.rect(960, 352, 250, 190, { w: 6, r: 6, fill: '#ffe9c9', p: seg(u, 9.7, 10.3) });
    k.poly([[940, 250], [1230, 250], [1212, 330], [958, 330], [940, 250]], { w: 6, c: C.coral, p: seg(u, 10.1, 10.8) });
    for (let i = 0; i < 4; i++) k.line(1000 + i * 57, 252, 1002 + i * 54, 328, { c: C.coral, w: 5, p: seg(u, 10.6, 11) });
    for (const x of [972, 1198]) k.line(x, 332, x, 352, { w: 5, p: seg(u, 10.3, 10.5) });
    k.text('FOOD', 1085, 466, 62, { align: 'c', c: C.amber, p: seg(u, 10.7, 11.3), w: 7 });
    k.line(90, 544, 1240, 544, { w: 5, c: C.soft, p: seg(u, 9.9, 10.6) });
    // served one after another: everyone shifts up
    const served = [12.4, 14, 15.6], cols = [C.hiYellow, C.hiBlue, C.hiGreen, C.hiPink, C.hiPurple, C.hiOrange];
    const adv = served.reduce((s, a) => s + ease(seg(u, a, a + 0.8)), 0), moving = served.some((a) => u > a && u < a + 0.8);
    cols.forEach((tint, i) => {
      const s = i - adv, join = i < 4 ? easeOut(seg(u, 9.8 + i * 0.12, 11 + i * 0.12)) : easeOut(seg(u, 11.6 + (i - 3) * 1.6, 12.6 + (i - 3) * 1.6));
      const x = s >= 0 ? 860 - s * 176 : 860 + s * -90;
      const xx = lerp(-120, x, join), leave = clamp(-s);
      buddy(k, xx, 542 - leave * 60, 1.25, { t: u + i * 0.7, tint, walk: moving || join < 1 ? u * 1.8 : undefined, wave: undefined, up: s < 0 }, join > 0.02 ? 1 - seg(leave, 0.55, 1) : 0);
      if (join > 0.6 && leave < 0.6) k.text(String(i + 1), xx, 402 - leave * 90, 56, { align: 'c', c: C.blue, a: clamp(1 - leave * 2) });
      if (leave > 0) k.group(1 - seg(u, served[i]! + 1.0, served[i]! + 1.4), () => icon.bag(k, 1), 1085, 218 - leave * 24, 0.8);
    });
    k.group(1 - seg(u, 15.8, 16.2), () => {
      k.arrow([[400, 270], [330, 280], [320, 330]].map(([x, y]) => [x! - 80, y!] as Pt), { c: C.coral, w: 5, p: seg(u, 11.6, 12.1) }); k.text('join at the back', 336, 284, 42, { c: C.coral, p: seg(u, 11.7, 12.4) });
      k.text('served next', 860, 196, 42, { align: 'c', c: C.green, p: seg(u, 12, 12.6) }); k.arrow([[850, 214], [838, 270], [856, 344]], { c: C.green, w: 5, p: seg(u, 12.3, 12.8) });
    });
    k.group(1, () => { icon.printer(k, seg(u, 16.2, 17)); }, 170, 214, 1); k.text('print jobs', 238, 232, 44, { p: seg(u, 16.6, 17.2) });
    k.group(1, () => { icon.music(k, seg(u, 17, 17.7)); }, 530, 214, 0.9); k.text('up next', 596, 232, 44, { p: seg(u, 17.3, 17.9) });
  });
  captions(k, u, [
    [1.2, 5.6, 'Every action you take lands on top of the pile.'], [5.9, 9.4, '[Y:Undo] simply takes the top one off.'],
    [10.2, 15.7, 'Whoever arrives first is served first.'], [16, 21, 'Printers, music and food orders all queue up.'],
  ]);
};

/* 135-155 s ------------------------------------------------------------- */
const hashing: Scene = (k, u) => {
  title(k, u, 'Hash maps: jump to the answer');
  const BX = 880, BY = 164, BH = 86, row = (i: number) => BY + i * BH;
  const runs: { key: string; val: string; b: number; a: number; c: string; hi: string; look?: boolean }[] = [
    { key: 'alice', val: '1', b: 3, a: 2.4, c: C.blue, hi: C.hiBlue }, { key: 'brad', val: '2', b: 1, a: 7, c: C.coral, hi: C.hiPink },
    { key: 'alice', val: '?', b: 3, a: 12, c: C.green, hi: C.hiGreen, look: true },
  ];
  for (let i = 0; i < 5; i++) {
    const on = u > 14.6 && i === 3;
    k.text(String(i), BX - 34, row(i) + 60, 48, { align: 'c', c: C.blue, p: seg(u, 1 + i * 0.12, 1.4 + i * 0.12) });
    k.rect(BX, row(i), 330, BH, { w: 5.5, r: 6, fill: C.white, p: seg(u, 0.7 + i * 0.15, 1.4 + i * 0.15), seed: i + 1, hatch: on ? C.hiGreen : undefined, hp: seg(u, 14.6, 15.2) });
  }
  // the machine
  const busy = runs.some((r) => u > r.a + 0.9 && u < r.a + 2) ? 1 : 0, sh = k.calm ? 0 : busy * Math.sin(u * 40) * 2.5;
  k.group(1, () => {
    k.rect(420, 262, 270, 196, { w: 6.5, r: 20, fill: '#f1e8ff', c: C.purple, p: seg(u, 1.2, 2), hatch: C.hiPurple });
    k.text('hash', 555, 322, 50, { align: 'c', c: C.purple, p: seg(u, 1.8, 2.2) }); k.text('function', 555, 366, 50, { align: 'c', c: C.purple, p: seg(u, 2, 2.5) });
    for (const [gx, r, d] of [[518, 25, 1], [574, 20, -1.25]] as const) {
      const q = seg(u, 1.8, 2.3), th = d * (busy ? u * 5 : u * 0.5);
      k.circle(gx, 412, r, { c: C.purple, w: 5, p: q, fill: C.white, amp: 0.6 });
      if (q >= 1) for (let i = 0; i < 6; i++) { const z = th + i * 1.047; k.line(gx + Math.cos(z) * r, 412 + Math.sin(z) * r, gx + Math.cos(z) * (r + 9), 412 + Math.sin(z) * (r + 9), { c: C.purple, w: 6, amp: 0 }); }
    }
  }, sh, 0);
  runs.forEach((r) => {
    const end = r.look ? 99 : r.a + 4.4;
    // key card slides into the machine
    const show = seg(u, r.a, r.a + 0.4), go = ease(seg(u, r.a + 0.5, r.a + 1.1));
    if (u >= r.a && go < 1) k.group(show * (1 - seg(go, 0.75, 1)), () => k.sticky(0, 0, 214, 92, r.hi, 1, -0.03, () => k.text(r.key + (r.look ? '?' : ''), 107, 62, 54, { align: 'c', c: r.c })), lerp(112, 300, go), 314, 1 - go * 0.3);
    k.group(1 - seg(u, end - 0.4, end), () => {
      const y = row(r.b) + BH / 2, num = seg(u, r.a + 1.9, r.a + 2.3);
      k.text(String(r.b), 746, 382, 74, { align: 'c', c: C.blue, p: num, w: 8 });
      if (num) k.arrow([[776, 356], [806, (356 + y) / 2], [828, y]], { c: r.c, w: 6, p: ease(seg(u, r.a + 2.2, r.a + 2.8)) });
    });
    if (!r.look) {
      const q = seg(u, r.a + 2.7, r.a + 3.3);
      k.text(r.key, BX + 104, row(r.b) + 60, 52, { align: 'c', c: C.blue, p: q }); k.line(BX + 218, row(r.b) + 6, BX + 218, row(r.b) + BH - 6, { w: 4, p: q }); k.text(r.val, BX + 274, row(r.b) + 62, 56, { align: 'c', c: C.amber, p: q });
    }
  });
  k.text('no searching!', 114, 224, 44, { c: C.soft, p: seg(u, 3.8, 4.5), a: 1 - seg(u, 6.8, 7.2) });
  burst(k, BX + 165, row(3) + 43, 150, seg(u, 14.9, 15.7), C.green);
  // login
  k.group(seg(u, 11.2, 11.3), () => {
    k.group(1, () => icon.lock(k, seg(u, 11.3, 12)), 150, 228, 0.8); k.text('log in', 204, 246, 48, { c: C.green, p: seg(u, 11.6, 12.1) });
  });
  k.group(1, () => {
    k.text('[Y:5,000,000 users]', 110, 550, 52, { p: seg(u, 15.4, 16.2) });
    k.text('found in [g:1 jump]', 110, 612, 52, { p: seg(u, 16.2, 16.9) });
    k.text('O(1)', 736, 560, 78, { align: 'c', c: C.green, p: seg(u, 16.8, 17.4), w: 9 });
    k.circle(736, 532, 88, { c: C.green, w: 6, p: seg(u, 17.3, 17.9) }, 58);
  });
  const bx = lerp(-80, 250, easeOut(seg(u, 1.8, 2.6)));
  buddy(k, u > 15 ? 532 : bx, u > 15 ? 612 : 560, 1, { t: u, up: u > 15.2, look: 1, mood: u > 15.2 ? 'wow' : 'smile', tint: C.hiGreen, wave: u < 6 ? u : undefined }, u > 14.6 ? (u > 15 ? seg(u, 15, 15.3) : 1 - seg(u, 14.6, 14.9)) : seg(u, 1.8, 1.9));
  captions(k, u, [
    [1.4, 6.6, 'A [Y:hash function] turns a name into a box number.'], [6.9, 11.2, 'Another name, another box.'], [11.6, 15.2, 'Logging in? Same name, same box, right away.'],
    [15.5, 21, 'It works even with millions of entries.'],
  ]);
};

/* 155-170 s ------------------------------------------------------------- */
const trees: Scene = (k, u) => {
  title(k, u, 'Trees and graphs');
  const T: Pt[] = [[330, 208], [200, 344], [462, 344], [126, 490], [270, 490], [398, 490], [540, 490]], par = [0, 0, 0, 1, 1, 2, 2], dfs = [0, 1, 3, 4, 2, 5, 6];
  const step = (u - 4) / 0.5;
  T.forEach(([x, y], i) => { if (i) { const [a, b] = T[par[i]!]!; k.line(a, b + 30, x, y - 34, { w: 5, p: seg(u, 0.9 + i * 0.22, 1.3 + i * 0.22), c: step >= dfs.indexOf(i) ? C.green : C.soft, seed: i }); } });
  T.forEach(([x, y], i) => {
    const o = dfs.indexOf(i), on = seg(step, o, o + 0.6);
    k.group(pop(seg(u, 0.7 + i * 0.22, 1.3 + i * 0.22)), () => {
      if (i < 3) { k.rect(-48, -36, 96, 72, { w: 0, fill: C.paper }); icon.folder(k, 1, on ? C.green : C.amber); if (on) k.text(String(o + 1), 0, 25, 42, { align: 'c', c: C.green, p: on }); }
      else { k.rect(-32, -38, 64, 78, { w: 5, r: 5, fill: C.white, c: on ? C.green : C.ink, hatch: on ? C.hiGreen : undefined, hp: on }); if (on) k.text(String(o + 1), 0, 18, 46, { align: 'c', c: C.green, p: on }); else for (const d of [-14, 0, 14]) k.line(-16, d, 16, d, { c: C.soft, w: 3.5 }); }
    }, x, y);
  });
  k.text('Depth-first: [g:go deep]', 332, 596, 46, { align: 'c', p: seg(u, 4.2, 5.2) });
  k.curve([[632, 170], [626, 380], [634, 600]], { c: C.line, w: 5, p: seg(u, 5.6, 6.4) });
  const G: Pt[] = [[728, 376], [868, 234], [884, 510], [1010, 372], [1052, 196], [1178, 312], [1150, 498]], E: [number, number][] = [[0, 1], [0, 2], [1, 3], [2, 3], [1, 4], [3, 5], [4, 5], [3, 6], [2, 6]], lvl = [0, 1, 1, 2, 2, 3, 2];
  const wave = (u - 9.6) / 0.95;
  E.forEach(([a, b], i) => {
    const [x1, y1] = G[a]!, [x2, y2] = G[b]!;
    k.line(x1, y1, x2, y2, { w: 5, c: C.soft, p: seg(u, 6.2 + i * 0.14, 6.7 + i * 0.14), seed: i + 1 });
    const l = Math.max(lvl[a]!, lvl[b]!);
    if (lvl[a] !== lvl[b]) k.line(...(lvl[a]! < lvl[b]! ? [x1, y1, x2, y2] : [x2, y2, x1, y1]) as [number, number, number, number], { w: 8, c: C.blue, p: seg(wave, l - 0.6, l), seed: i + 1 });
  });
  G.forEach(([x, y], i) => {
    const l = lvl[i]!, on = i ? seg(wave, l - 0.1, l + 0.3) : seg(u, 8.4, 8.8), hi = [C.hiYellow, C.hiBlue, C.hiPurple, C.hiPink][l]!;
    k.group(pop(seg(u, 5.9 + i * 0.16, 6.4 + i * 0.16)), () => {
      k.circle(0, 0, 40, { w: 5.5, fill: C.white, hatch: hi, hp: on, c: on ? [C.amber, C.blue, C.purple, C.coral][l] : C.ink, seed: i + 1 });
      k.group(1, () => { k.circle(0, -9, 9, { w: 4.5 }); k.curve([[-17, 21], [-10, 7], [0, 5], [10, 7], [17, 21]], { w: 4.5 }); });
    }, x, y, 1 + Math.sin(on * Math.PI) * 0.15);
  });
  k.text('you', 728, 456, 44, { align: 'c', c: C.amber, p: seg(u, 8.4, 8.8) });
  k.text('Breadth-first: [b:spread out]', 940, 596, 46, { align: 'c', p: seg(u, 9.6, 10.6) });
  k.text('friend of a friend?', 1030, 140, 42, { align: 'c', c: C.purple, p: seg(u, 11.8, 12.6) });
  // Bit rides along the depth-first walk
  const s = clamp(step, 0, 6), i0 = Math.floor(s), p0 = T[dfs[i0]!]!, p1 = T[dfs[Math.min(6, i0 + 1)]!]!;
  const [bx, by] = hop(p0, p1, 30, ease(clamp((s - i0 - 0.4) / 0.6)));
  buddy(k, bx, by - 34, 0.56, { t: u, up: step > 0 && step < 6 }, seg(u, 3.2, 3.6));
  captions(k, u, [[1.2, 5.6, 'Folders inside folders: that is a [Y:tree].'], [5.9, 10.6, 'Friends and roads connect freely: a [Y:graph].'], [10.8, 16, 'That walk suggests "people you may know".'.replace(/"/g, "'")]]);
};

/* 170-180 s ------------------------------------------------------------- */
const next: Scene = (k, u) => {
  title(k, u, 'How fast is it, really?');
  const O: Pt = [128, 570], L = 480;
  k.arrow([O, [O[0] + L + 60, O[1]]], { w: 6, p: seg(u, 0.7, 1.3) }); k.arrow([O, [O[0], 164]], { w: 6, p: seg(u, 0.7, 1.3) });
  k.text('more data', O[0] + 210, 618, 40, { c: C.soft, p: seg(u, 1.1, 1.6) }); k.text('more work', 150, 190, 40, { c: C.soft, p: seg(u, 1.1, 1.6) });
  const f = (fn: (x: number) => number, to = 1): Pt[] => Array.from({ length: 9 }, (_, i) => { const x = (i / 8) * to; return [O[0] + x * L, O[1] - fn(x) * 380]; });
  k.curve(f(() => 0.1), { c: C.green, w: 9, p: ease(seg(u, 1.5, 2.3)) }); k.text('O(1)', 622, 546, 50, { c: C.green, p: seg(u, 2.2, 2.6) });
  k.curve(f((x) => 0.02 + x * 0.62), { c: C.amber, w: 9, p: ease(seg(u, 2.2, 3)) }); k.text('O(n)', 622, 344, 50, { c: C.amber, p: seg(u, 2.9, 3.3) });
  k.curve(f((x) => x * x * 2.6, 0.62), { c: C.coral, w: 9, p: ease(seg(u, 2.9, 3.9)) }); k.text('O(n²)', 442, 198, 50, { c: C.coral, p: seg(u, 3.7, 4.1) });
  const g = clamp(u / 10);
  buddy(k, 240 + g * 250, O[1] - 42, 0.66, { t: u, walk: u < 9.8 ? u * 1.3 : undefined }, seg(u, 2.3, 2.7));
  const items: [string, string, string][] = [['Sorting', '', C.hiBlue], ['Binary', 'search', C.hiYellow], ['Heaps', '', C.hiPink], ['Back-', 'tracking', C.hiGreen], ['Dynamic', 'programming', C.hiPurple], ['Bit', 'tricks', C.hiOrange]];
  items.forEach(([a, b, c], i) => {
    const at = 4 + i * 0.42;
    k.sticky(772 + (i % 2) * 236, 142 + Math.floor(i / 2) * 156, 218, 136, c, seg(u, at, at + 0.4), [-0.04, 0.03, 0.02, -0.03, -0.02, 0.045][i]! + (k.calm ? 0 : Math.sin(u * 1.4 + i) * 0.008), () => {
      if (b) { k.text(a, 109, 62, 46, { align: 'c', p: seg(u, at + 0.3, at + 0.7) }); k.text(b, 109, 108, b.length > 9 ? 37 : 46, { align: 'c', p: seg(u, at + 0.5, at + 0.9) }); }
      else k.text(a, 109, 86, 50, { align: 'c', p: seg(u, at + 0.3, at + 0.8) });
    });
  });
  captions(k, u, [[1, 5.6, '[Y:Big-O] tells us how the work grows.'], [5.9, 99, 'One picture at a time. See you inside!']]);
};

export const SCENES: { at: number; draw: Scene }[] = [
  { at: 0, draw: hook }, { at: 15, draw: ram }, { at: 40, draw: arrays }, { at: 65, draw: growing }, { at: 90, draw: linked },
  { at: 115, draw: stackQueue }, { at: 135, draw: hashing }, { at: 155, draw: trees }, { at: 170, draw: next },
];
