import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { C, lerp, outBack, rnd, seg, smooth } from './ease';
import { layout } from './hand';

export type V3 = [number, number, number];
type Std = THREE.MeshStandardMaterial;
export type Clay = THREE.Mesh<THREE.BufferGeometry, Std>;
export interface Block { g: THREE.Group; mesh: Clay; mat: Std }
export interface Tube { mesh: Clay; tip: Clay; curve: THREE.Curve<THREE.Vector3>; draw: (p: number) => void }
export interface Mob { m: THREE.InstancedMesh; put: (i: number, x: number, y: number, z: number, s?: number, sy?: number, tint?: THREE.Color) => void; flush: () => void; show: (v: boolean) => void }

const colorCache = new Map<string, THREE.Color>();
export const col = (hex: string) => {
  let c = colorCache.get(hex);
  if (!c) colorCache.set(hex, (c = new THREE.Color(hex)));
  return c;
};

/** Pop an object in (and optionally out) by scale. */
export const pop = (o: THREE.Object3D, t: number, a: number, b = Infinity, dur = 0.6) => {
  const p = outBack(seg(t, a, a + dur)) * (b === Infinity ? 1 : 1 - smooth(seg(t, b - 0.4, b)));
  o.visible = p > 0.002;
  o.scale.setScalar(Math.max(p, 0.001));
};

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3();

/** What every segment's kit has in common: the clay bump map and the ink outline. Lives as long as the stage. */
export class Shared {
  small = false;
  private edge = { value: 0.06 };
  bump = this.thumbprints();
  /** Ink line: the same shape, a little fatter and seen from the inside, with an uneven width like a brush pen. */
  ink = new THREE.MeshBasicMaterial({ color: C.ink, side: THREE.BackSide });

  constructor() {
    this.ink.onBeforeCompile = (sh) => {
      sh.uniforms.uEdge = this.edge;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uEdge;')
        .replace('#include <begin_vertex>', 'vec3 transformed = position + normal * uEdge * (0.8 + 0.45 * sin(position.x * 2.3 + position.y * 3.1 + position.z * 1.7));');
    };
  }

  /** Small screens get thicker ink. */
  setSmall(small: boolean) { this.small = small; this.edge.value = small ? 0.1 : 0.06; }
  dispose() { this.bump.dispose(); this.ink.dispose(); }

  /** Height map of kneaded clay: soft dents plus a few fingerprint swirls. */
  private thumbprints() {
    const n = 256, cv = document.createElement('canvas');
    cv.width = cv.height = n;
    const g = cv.getContext('2d')!;
    g.fillStyle = '#808080';
    g.fillRect(0, 0, n, n);
    for (let i = 0; i < 90; i++) {
      const x = rnd(i) * n, y = rnd(i + 200) * n, r = 14 + rnd(i + 400) * 34, up = i % 2;
      for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) {
        const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
        gr.addColorStop(0, up ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.16)');
        gr.addColorStop(1, 'rgba(128,128,128,0)');
        g.fillStyle = gr;
        g.fillRect(x + ox - r, y + oy - r, r * 2, r * 2);
      }
    }
    g.lineWidth = 1.6;
    [[70, 80], [190, 180], [200, 50]].forEach(([x, y], k) => {
      for (let r = 3; r < 30; r += 4) {
        g.strokeStyle = `rgba(0,0,0,${0.2 * (1 - r / 34)})`;
        g.beginPath();
        g.ellipse(x!, y!, r, r * 1.35, k * 0.8, 0, 5.4);
        g.stroke();
      }
    });
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }
}

/** Builds and owns every geometry, texture and material of one segment, and frees them all when the segment is dropped. */
export class Kit {
  private geos = new Map<string, THREE.BufferGeometry>();
  private texs = new Map<string, { tex: THREE.CanvasTexture; aspect: number }>();
  private owned: { dispose: () => void }[] = [];
  private sprites: { s: THREE.Sprite; w: number; h: number }[] = [];
  private bump: THREE.Texture;
  private ink: THREE.Material;

  constructor(private shared: Shared) {
    this.bump = shared.bump;
    this.ink = shared.ink;
  }

  private get tagScale() { return this.shared.small ? 1.45 : 1; }
  /** Bigger tags on small screens. The world calls this after a resize. */
  refit() { this.sprites.forEach(({ s, w, h }) => s.scale.set(w * this.tagScale, h * this.tagScale, 1)); }
  /** Uploads every picture now, so nothing hitches when it first appears. */
  warm(r: THREE.WebGLRenderer) { this.texs.forEach((e) => r.initTexture(e.tex)); }

  own<T extends { dispose: () => void }>(x: T): T { this.owned.push(x); return x; }

  geo(key: string, make: () => THREE.BufferGeometry) {
    let g = this.geos.get(key);
    if (!g) this.geos.set(key, (g = make()));
    return g;
  }

  /** Nudges every vertex so nothing is machine-perfect. */
  private knead(g: THREE.BufferGeometry, amp: number) {
    const p = g.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      p.setXYZ(i, x + amp * Math.sin(y * 2.1 + z * 1.3 + 1), y + amp * Math.sin(x * 1.7 + z * 2.2), z + amp * Math.sin(x * 1.9 + y * 1.6 + 2));
    }
    return g;
  }

  rounded(w: number, h: number, d: number, r = 0.26) {
    return this.geo(`r${w}|${h}|${d}|${r}`, () => this.knead(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), Math.min(0.045, h * 0.06)));
  }

  mat(color: string, emissive = 0) {
    return this.own(new THREE.MeshStandardMaterial({ color, roughness: 0.92, metalness: 0, bumpMap: this.bump, bumpScale: 2.2, emissive: color, emissiveIntensity: emissive }));
  }

  mesh(geo: THREE.BufferGeometry, color: string, outline = true, emissive = 0): Clay {
    const m = new THREE.Mesh(geo, this.mat(color, emissive));
    m.castShadow = m.receiveShadow = true;
    if (outline) m.add(new THREE.Mesh(geo, this.ink));
    return m;
  }

  box(w: number, h: number, d: number, color: string, r?: number) { return this.mesh(this.rounded(w, h, d, r), color); }

  ball(r: number, color: string, emissive = 0) {
    return this.mesh(this.geo(`s${r}`, () => this.knead(new THREE.SphereGeometry(r, 32, 22), 0.04 * r)), color, true, emissive);
  }

  /** A turned shape (pot, disc, funnel) from a profile of [radius, height] points. */
  lathe(key: string, profile: [number, number][], color: string) {
    return this.mesh(this.geo(`l${key}`, () => {
      const c = new THREE.SplineCurve(profile.map(([x, y]) => new THREE.Vector2(x, y)));
      return this.knead(new THREE.LatheGeometry(c.getPoints(28), 36), 0.03);
    }), color);
  }

  /** Many copies of one block in a single draw call (plus one for the ink). */
  mob(geo: THREE.BufferGeometry, n: number, outline = true): Mob {
    const m = this.own(new THREE.InstancedMesh(geo, this.mat('#ffffff'), n));
    (m.material as Std).emissiveIntensity = 0;
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    const o = outline ? new THREE.InstancedMesh(geo, this.ink, n) : null;
    if (o) { o.instanceMatrix = m.instanceMatrix; o.frustumCulled = false; m.add(o); }
    return {
      m,
      put: (i, x, y, z, s = 1, sy = s, tint) => {
        m.setMatrixAt(i, M.compose(P.set(x, y, z), Q, S.set(Math.max(s, 0.001), Math.max(sy, 0.001), Math.max(s, 0.001))));
        if (tint) m.setColorAt(i, tint);
      },
      flush: () => { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; },
      show: (v) => { m.visible = v; },
    };
  }

  /** Hand lettering on a transparent (or paper tag) canvas. `press` adds a light lower lip so it reads as carved. */
  private lettering(str: string, color: string, tag?: string) {
    const key = `${str}|${color}|${tag}`;
    const hit = this.texs.get(key);
    if (hit) return hit;
    const px = 104, l = layout(str), padX = tag ? 40 : 14, h = tag ? 168 : 140;
    const cv = document.createElement('canvas');
    cv.width = Math.ceil((l.w * px) / 100 + padX * 2);
    cv.height = h;
    const g = cv.getContext('2d')!;
    g.lineCap = g.lineJoin = 'round';
    if (tag) {
      g.beginPath();
      g.moveTo(10, 16); g.quadraticCurveTo(cv.width / 2, 6, cv.width - 12, 12);
      g.quadraticCurveTo(cv.width - 4, h / 2, cv.width - 14, h - 14);
      g.quadraticCurveTo(cv.width / 2, h - 5, 12, h - 11);
      g.quadraticCurveTo(5, h / 2, 10, 16);
      g.fillStyle = C.paper; g.fill();
      g.lineWidth = 8; g.strokeStyle = C.ink; g.stroke();
      g.lineWidth = 9; g.strokeStyle = tag;
      g.beginPath(); g.moveTo(padX, h - 27); g.quadraticCurveTo(cv.width / 2, h - 33, cv.width - padX, h - 25); g.stroke();
    }
    const base = tag ? 112 : 100;
    const write = (dx: number, dy: number, c: string, w: number) => {
      g.strokeStyle = c; g.lineWidth = w;
      g.beginPath();
      l.items.forEach((it) => it.strokes.forEach((pts) => {
        for (let i = 0; i < pts.length; i += 2) {
          const x = padX + ((it.x + pts[i]!) * px) / 100 + dx, y = base + ((it.dy + pts[i + 1]!) * px) / 100 + dy;
          if (i) g.lineTo(x, y); else g.moveTo(x, y);
        }
      }));
      g.stroke();
    };
    if (!tag) write(3, 4, color === C.ink ? 'rgba(255,244,220,0.6)' : 'rgba(59,36,32,0.55)', 13);
    write(0, 0, color, 13);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const e = { tex, aspect: cv.width / cv.height };
    this.texs.set(key, e);
    return e;
  }

  /** Flat carved text. `h` is the height of the texture in world units; `maxW` squeezes long words. */
  text(str: string, h: number, color: string = C.ink, maxW = Infinity) {
    const { tex, aspect } = this.lettering(str, color);
    const m = new THREE.Mesh(
      this.geo('plane', () => new THREE.PlaneGeometry(1, 1)),
      this.own(new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })),
    );
    const k = Math.min(1, maxW / (h * aspect));
    m.scale.set(h * aspect * k, h * k, 1);
    m.renderOrder = 2;
    return m;
  }

  /** Paper tag (or plain lettering) that always faces the camera, inside a group so it can be popped by scale. */
  tag(str: string, h: number, line?: string, color: string = C.ink) {
    const { tex, aspect } = this.lettering(str, color, line);
    const s = new THREE.Sprite(this.own(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false, fog: false })));
    s.scale.set(h * aspect * this.tagScale, h * this.tagScale, 1);
    s.renderOrder = 6;
    this.sprites.push({ s, w: h * aspect, h });
    const g = new THREE.Group();
    g.add(s);
    return g;
  }

  /** A clay block with carved text on its front face. Origin is the block's centre. */
  block(w: number, h: number, d: number, color: string, text?: string, textH = h * 0.8, textColor: string = C.ink): Block {
    const g = new THREE.Group();
    const mesh = this.box(w, h, d, color);
    g.add(mesh);
    if (text !== undefined) {
      const tx = this.text(text, textH, textColor, w * 0.86);
      tx.position.z = d / 2 + 0.06;
      g.add(tx);
    }
    return { g, mesh, mat: mesh.material };
  }

  /** A clay plaque on two pegs, planted in the sand: the O(...) verdicts. Origin is on the ground. */
  plaque(big: string, small: string, color: string) {
    const g = new THREE.Group();
    const w = 5.6;
    const slab = this.box(w, 3.1, 0.55, color, 0.24);
    slab.position.y = 2.75;
    const a = this.text(big, 2.3, C.cream, w * 0.8);
    a.position.set(0, 3.2, 0.34);
    const b = this.text(small, 0.98, C.cream, w * 0.9);
    b.position.set(0, 1.86, 0.34);
    g.add(slab, a, b);
    for (const x of [-1.7, 1.7]) { const p = this.box(0.4, 1.6, 0.4, C.deep, 0.15); p.position.set(x, 0.6, 0); g.add(p); }
    return g;
  }

  /** A clay coil that can be drawn from 0 to 1, with a cone (or nothing) at its tip. */
  tube(curve: THREE.Curve<THREE.Vector3>, color: string, r = 0.14, arrow = true, segs = 44): Tube {
    const geo = this.own(new THREE.TubeGeometry(curve, segs, r, 10));
    const mesh = this.mesh(geo, color, true, 0.08);
    const tip = this.mesh(this.geo(`cone${r}`, () => new THREE.LatheGeometry([[0, r * 3.2], [r * 0.7, r * 2.7], [r * 2.7, -r * 2.6], [r * 2.3, -r * 3.2], [0, -r * 3.2]].map(([x, y]) => new THREE.Vector2(x, y)).reverse(), 18)), color, true, 0.08);
    const up = new THREE.Vector3(0, 1, 0);
    const draw = (p: number) => {
      mesh.visible = p > 0.01;
      tip.visible = arrow && mesh.visible;
      geo.setDrawRange(0, Math.round(p * segs) * 10 * 6);
      if (!tip.visible) return;
      const u = Math.round(p * segs) / segs;
      tip.position.copy(curve.getPointAt(u));
      tip.quaternion.setFromUnitVectors(up, curve.getTangentAt(u));
    };
    draw(0);
    return { mesh, tip, curve, draw };
  }

  dispose() {
    this.geos.forEach((g) => g.dispose());
    this.texs.forEach((e) => e.tex.dispose());
    this.owned.forEach((o) => o.dispose());
  }
}

/** An arc that leaves `a` upwards and lands on `b` from above. */
export const arc = (a: V3, b: V3, h: number) =>
  new THREE.CubicBezierCurve3(new THREE.Vector3(...a), new THREE.Vector3(a[0], a[1] + h, a[2]), new THREE.Vector3(b[0], b[1] + h, b[2]), new THREE.Vector3(...b));

/** Parabolic hop between two points, written into `o.position`. */
export const hop = (o: THREE.Object3D, a: V3, b: V3, p: number, h: number) =>
  o.position.set(lerp(a[0], b[0], p), lerp(a[1], b[1], p) + 4 * h * p * (1 - p), lerp(a[2], b[2], p));

const UP = new THREE.Vector3(0, 1, 0), D = new THREE.Vector3();
/** Stretch a unit-high rod between two points; p draws it from a towards b. */
export const link = (m: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, p: number) => {
  m.visible = p > 0.01;
  if (!m.visible) return;
  D.subVectors(b, a);
  const len = D.length() * p;
  m.position.copy(a).addScaledVector(D, p / 2);
  m.scale.set(1, len, 1);
  m.quaternion.setFromUnitVectors(UP, D.normalize());
};
