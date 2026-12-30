import { C, clamp, seg, type Pen, type Pt } from './pen';

export interface BuddyOpt { walk?: number; wave?: number; c?: string; tint?: string; look?: number; mood?: 'smile' | 'wow' | 'flat'; t?: number; up?: boolean }

/** "Bit", the little box that explores every structure. (x, y) is where the feet touch; about 100 units tall at s = 1. */
export function buddy(k: Pen, x: number, y: number, s = 1, o: BuddyOpt = {}, a = 1) {
  k.group(a, () => {
    const w = o.walk ?? 0, sw = Math.sin(w * Math.PI * 2), bob = o.walk !== undefined ? -Math.abs(sw) * 5 : 0;
    const c = o.c ?? C.ink, look = o.look ?? 1;
    k.poly([[-13, -24 + bob], [-13 + sw * 13, -2], [-3 + sw * 13, -1]], { c, w: 4.5, amp: 0.5 }); k.poly([[13, -24 + bob], [13 - sw * 13, -2], [23 - sw * 13, -1]], { c, w: 4.5, amp: 0.5 });
    const wv = o.wave !== undefined ? Math.sin(o.wave * 9) * 0.35 : 0;
    if (o.up) { k.curve([[-30, -52], [-44, -70], [-38, -94]], { c, w: 4.5, amp: 0.5 }); k.curve([[30, -52], [44, -70], [38, -94]], { c, w: 4.5, amp: 0.5 }); }
    else {
      k.curve([[-30, -50 + bob], [-42, -40 + bob], [-44 - sw * 6, -26 + bob]], { c, w: 4.5, amp: 0.5 });
      if (o.wave !== undefined) k.curve([[30, -52], [48, -62], [52 + wv * 26, -88 + Math.abs(wv) * 8]], { c, w: 4.5, amp: 0.5 });
      else k.curve([[30, -50 + bob], [42, -40 + bob], [44 - sw * 6, -26 + bob]], { c, w: 4.5, amp: 0.5 });
    }
    k.rect(-30, -84 + bob, 60, 60, { c, w: 4.5, fill: C.white, hatch: o.tint ?? C.hiYellow, hp: 1, r: 14, seed: 4 });
    const g = k.ctx, blink = o.t !== undefined && (o.t * 0.37) % 1 > 0.965;
    g.fillStyle = c;
    for (const e of [-1, 1]) {
      g.beginPath(); g.ellipse(e * 11 + look * 4, -60 + bob, 4.2, blink ? 1 : 6, 0, 0, 7); g.fill();
      g.save(); g.globalAlpha *= 0.55; g.fillStyle = '#ff9d8f'; g.beginPath(); g.ellipse(e * 20 + look * 2, -48 + bob, 5, 3.4, 0, 0, 7); g.fill(); g.restore();
    }
    if (o.mood === 'wow') k.circle(look * 4, -42 + bob, 5, { c, w: 3.4, amp: 0.3 });
    else if (o.mood === 'flat') k.line(-6 + look * 4, -42 + bob, 7 + look * 4, -44 + bob, { c, w: 3.4, amp: 0.3 });
    else k.curve([[-9 + look * 4, -46 + bob], [look * 4, -38 + bob], [9 + look * 4, -46 + bob]], { c, w: 3.4, amp: 0.3 });
  }, x, y, s);
}

type Icon = (k: Pen, p: number, c?: string) => void;
/** Doodled icons, each about 100 x 100 around the origin. */
export const icon: Record<'undo' | 'music' | 'pin' | 'lock' | 'search' | 'printer' | 'bag' | 'friends' | 'folder' | 'check' | 'watch', Icon> = {
  undo: (k, p, c = C.blue) => { k.curve([[34, 34], [46, 2], [18, -24], [-14, -22], [-36, -10]], { c, w: 9, p: seg(p, 0, 0.7) }); k.poly([[-14, -40], [-40, -9], [-8, 10]], { c, w: 9, p: seg(p, 0.6, 1) }); },
  music: (k, p, c = C.purple) => { k.circle(-24, 30, 14, { c, w: 6, hatch: c, p: seg(p, 0, 0.4) }, 11); k.circle(28, 20, 14, { c, w: 6, hatch: c, p: seg(p, 0.2, 0.6) }, 11); k.poly([[-11, 28], [-11, -34], [41, -46], [41, 18]], { c, w: 7, p: seg(p, 0.4, 1) }); k.line(-11, -20, 41, -32, { c, w: 6, p: seg(p, 0.8, 1) }); },
  pin: (k, p, c = C.coral) => { k.curve([[0, 46], [-30, 0], [-26, -34], [0, -48], [26, -34], [30, 0], [0, 46]], { c, w: 7, p: seg(p, 0, 0.75) }); k.circle(0, -16, 12, { c, w: 6, hatch: c, p: seg(p, 0.6, 1) }); },
  lock: (k, p, c = C.green) => { k.rect(-34, -8, 68, 52, { c, w: 7, hatch: C.hiGreen, p: seg(p, 0, 0.7) }); k.curve([[-21, -8], [-21, -34], [0, -48], [21, -34], [21, -8]], { c, w: 7, p: seg(p, 0.4, 1) }); k.line(0, 12, 0, 26, { c, w: 7, p: seg(p, 0.8, 1) }); },
  search: (k, p, c = C.blue) => { k.circle(-8, -8, 30, { c, w: 7, fill: C.white, p: seg(p, 0, 0.7) }); k.line(15, 16, 42, 44, { c, w: 11, p: seg(p, 0.6, 1) }); },
  printer: (k, p, c = C.ink) => { k.rect(-28, -46, 56, 34, { c, w: 5, fill: C.white, p: seg(p, 0, 0.5) }); k.rect(-48, -16, 96, 40, { c, w: 6, fill: C.white, hatch: C.hiBlue, p: seg(p, 0.2, 0.8) }); k.rect(-28, 10, 56, 36, { c, w: 5, fill: C.white, p: seg(p, 0.5, 1) }); k.line(-16, 24, 16, 24, { c: C.soft, w: 4, p: seg(p, 0.8, 1) }); k.line(-16, 34, 8, 34, { c: C.soft, w: 4, p: seg(p, 0.8, 1) }); },
  bag: (k, p, c = C.amber) => { k.poly([[-32, -20], [-26, 44], [26, 44], [32, -20], [-32, -20]], { c, w: 6, p: seg(p, 0, 0.8) }); k.curve([[-14, -20], [-10, -44], [10, -44], [14, -20]], { c, w: 6, p: seg(p, 0.6, 1) }); k.curve([[-10, 10], [0, 20], [10, 10]], { c, w: 5, p: seg(p, 0.8, 1) }); },
  friends: (k, p, c = C.green) => { for (const [i, x] of [-26, 26].entries()) { const q = seg(p, i * 0.3, 0.7 + i * 0.3); k.circle(x, -20, 15, { c, w: 6, p: q, hatch: C.hiGreen }); k.curve([[x - 24, 38], [x - 18, 8], [x, 2], [x + 18, 8], [x + 24, 38]], { c, w: 6, p: q }); } },
  folder: (k, p, c = C.amber) => { k.poly([[-42, 32], [-42, -30], [-14, -30], [-4, -18], [42, -18], [42, 32], [-42, 32]], { c, w: 6, p }); k.line(-42, -12, 42, -12, { c, w: 4, p: seg(p, 0.7, 1) }); },
  check: (k, p, c = C.green) => { k.poly([[-26, 2], [-6, 24], [34, -28]], { c, w: 11, p }); },
  watch: (k, p, c = C.ink) => { k.circle(0, 6, 36, { c, w: 6, fill: C.white, p: seg(p, 0, 0.7) }); k.line(0, -30, 0, -44, { c, w: 8, p: seg(p, 0.6, 1) }); k.line(0, 6, 0, -16, { c, w: 5, p: seg(p, 0.7, 1) }); k.line(0, 6, 13, 12, { c: C.coral, w: 5, p: seg(p, 0.8, 1) }); },
};

/** Curly brace opening downwards from y, spanning x1..x2. */
export function brace(k: Pen, x1: number, x2: number, y: number, c: string, p: number) {
  const m = (x1 + x2) / 2;
  k.curve([[x1, y], [x1 + 22, y + 13], [m - 40, y + 14], [m, y + 36]], { c, w: 5, p });
  k.curve([[x2, y], [x2 - 22, y + 13], [m + 40, y + 14], [m, y + 36]], { c, w: 5, p });
}

/** Little burst of lines around a point, for "aha" moments. q runs 0..1. */
export function burst(k: Pen, x: number, y: number, r: number, q: number, c: string = C.amber) {
  if (q <= 0 || q >= 1) return;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.2, r1 = r * (0.9 + q * 0.35), r2 = r * (1 + q * 0.75);
    k.line(x + Math.cos(a) * r1, y + Math.sin(a) * r1, x + Math.cos(a) * r2, y + Math.sin(a) * r2, { c, w: 5, a: clamp((1 - q) * 2) });
  }
}

/** Rubber-stamp style verdict: big text in a hand-drawn ring. */
export function stamp(k: Pen, x: number, y: number, label: string, sub: string, c: string, hi: string, p: number, size = 74) {
  if (p <= 0) return;
  k.group(1, () => {
    k.circle(0, 0, 128, { c, w: 7, p: seg(p, 0, 0.6), hatch: hi, hp: seg(p, 0.3, 0.9) }, 74);
    k.text(label, 0, size * 0.33, size, { c, align: 'c', p: seg(p, 0.25, 0.85) });
    if (sub) k.text(sub, 0, 122, 40, { c, align: 'c', p: seg(p, 0.6, 1) });
  }, x, y, 1, -0.06);
}

/** Point on a parabola-like hop between two spots. */
export const hop = (a: Pt, b: Pt, h: number, p: number): Pt => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p - h * 4 * p * (1 - p)];
