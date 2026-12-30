import * as THREE from 'three';
import { bounce, C, lerp, outBack, seg, smooth } from './ease';
import { col, pop, type Block, type Kit, type V3 } from './kit';

/* Ready-made teaching props, built from the clay kit. Each has a `g` to add to your group and is driven from t. */

const K = new THREE.Color();
export type Tint = readonly [hex: string, amount: number];

/** Several texts in one place, one visible at a time: counters, changing cell values, bits. */
export function flip(k: Kit, words: readonly string[], h: number, color: string = C.ink, maxW = Infinity) {
  const g = new THREE.Group();
  const list = [...new Set(words)].map((s) => { const m = k.text(s, h, color, maxW); m.visible = false; g.add(m); return { s, m }; });
  return { g, show: (word: string) => list.forEach((e) => { e.m.visible = e.s === word; }) };
}

export interface RowLook { lift?: (i: number) => number; tint?: (i: number) => Tint | null }
/** A row of value blocks on a wooden shelf, with index numbers on the shelf and addresses in the sand. */
export function row(k: Kit, values: readonly string[], o: { color?: string; textColor?: string; index?: boolean; address?: (i: number) => string } = {}) {
  const g = new THREE.Group(), PITCH = 2.2, base = o.color ?? C.ochre;
  const X = (i: number) => (i - (values.length - 1) / 2) * PITCH;
  const shelf = k.box(values.length * PITCH + 0.5, 1.3, 2.6, C.deep, 0.28);
  g.add(shelf);
  const cells = values.map((v, i) => {
    const b: Block = k.block(2.02, 2.02, 2.02, base, v || undefined, 2, o.textColor);
    const idx = new THREE.Group(), ad = new THREE.Group();
    if (o.index !== false) idx.add(k.text(String(i), 1.35, C.cream));
    idx.position.set(X(i), 0.66, 1.4);
    if (o.address) ad.add(k.text(o.address(i), 1.05, '#7f3f72'));
    ad.position.set(X(i), 0.34, 3);
    ad.rotation.x = -0.7;
    g.add(b.g, idx, ad);
    return { ...b, idx, ad };
  });
  return {
    g, X, cells, shelf,
    /** Height of a block's centre at rest, and of its top. */
    Y: 2.36, TOP: 3.4,
    /** Shelf rises at `at`, then blocks drop in one by one, then indexes and addresses pop up. */
    render(t: number, at: number, look: RowLook = {}) {
      shelf.position.y = lerp(-0.8, 0.64, smooth(seg(t, at - 1.2, at)));
      cells.forEach((c, i) => {
        const a = at + 0.2 + i * 0.22, tint = look.tint?.(i);
        c.g.visible = t > a;
        c.g.position.set(X(i), lerp(13, 2.36, bounce(seg(t, a, a + 0.75))) + (look.lift?.(i) ?? 0), 0);
        c.mat.color.copy(col(base));
        if (tint) c.mat.color.lerp(col(tint[0]), tint[1]);
        pop(c.idx, t, at + 2 + i * 0.08);
        pop(c.ad, t, at + 2.8 + i * 0.08);
      });
    },
  };
}

/** A clay finger pointing down at something, with a name tag above. Put it 0.4 above the thing. */
export function pointer(k: Kit, label: string, color: string = C.rust) {
  const g = new THREE.Group();
  const cone = k.mesh(k.geo('finger', () => new THREE.ConeGeometry(0.62, 1.3, 18)), color);
  cone.rotation.x = Math.PI;
  cone.position.y = 0.75;
  const tag = k.tag(label, 1.35, color);
  tag.position.y = 2.25;
  g.add(cone, tag);
  return { g, to: (x: number, y: number, z = 0) => { g.position.set(x, y, z); } };
}

/** A ball with a word on it that always faces the camera: tree and graph nodes. Move `g`; colour with `mat`. */
export function node(k: Kit, text: string, color: string = C.teal, r = 1.05, textColor: string = C.cream) {
  const g = new THREE.Group();
  const ball = k.ball(r, color);
  const l = k.tag(text, r * 1.7, undefined, textColor);
  g.add(ball, l);
  return { g, ball, mat: ball.material };
}

/** A rod between two nodes: call `link(edge, a, b, progress)` from ./kit every frame. */
export const edge = (k: Kit, color: string = C.cream, r = 0.14) => k.mesh(k.geo(`rod${r}`, () => new THREE.CylinderGeometry(r, r, 1, 10)), color);

/** Rows x cols of tiles in one draw call, standing up like a wall or lying on the table. Values go on top with k.text or flip at `at(r, c)`. */
export function grid(k: Kit, rows: number, cols: number, o: { pitch?: number; standing?: boolean; depth?: number } = {}) {
  const p = o.pitch ?? 1.7, s = p * 0.91, d = o.depth ?? 0.9;
  const m = k.mob(o.standing ? k.rounded(s, s, d, 0.2) : k.rounded(s, d, s, 0.2), rows * cols);
  /** Centre of the tile's readable face. */
  const at = (r: number, c: number): V3 => {
    const x = (c - (cols - 1) / 2) * p;
    return o.standing ? [x, 0.2 + (rows - 1 - r + 0.5) * p, d / 2 + 0.06] : [x, d + 0.06, (r - (rows - 1) / 2) * p];
  };
  return {
    g: m.m, at,
    render(tile: (r: number, c: number) => { show: number; tint: Tint; base?: string; lift?: number }) {
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const e = tile(r, c), q = at(r, c), lift = e.lift ?? 0;
        K.copy(col(e.base ?? C.cream)).lerp(col(e.tint[0]), e.tint[1]);
        m.put(r * cols + c, q[0], o.standing ? q[1] : d / 2 + lift, o.standing ? lift : q[2], e.show, undefined, K);
      }
      m.flush();
    },
  };
}

/** 0..1 springy entrance for `show` values. */
export const grow = (t: number, at: number, dur = 0.6) => outBack(seg(t, at, at + dur));
