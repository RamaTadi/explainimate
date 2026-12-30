import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/* ---------- palette ---------- */
export const C = {
  bg: '#1b1d24', floor: '#2b2f3a', slate: '#4a5164', deep: '#333947', ink: '#171a21', white: '#f1f3f8', grey: '#aab1c0',
  blue: '#7db4ff', amber: '#ffc35a', purple: '#b48ff5', mint: '#5ee2a6', coral: '#ff8172', pink: '#f7a8c4',
} as const;
export const PASTELS = [C.blue, C.amber, C.purple, C.mint, C.coral, C.pink];

/* ---------- time maths (everything is a pure function of t) ---------- */
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** 0..1 progress of t through [a, b]. */
export const seg = (t: number, a: number, b: number) => (a === Infinity ? 0 : clamp((t - a) / (b - a)));
export const smooth = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);
export const outCubic = (x: number) => 1 - (1 - x) ** 3;
export const outBack = (x: number) => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
/** Eases in after `a`, holds, eases out before `b`. */
export const hold = (t: number, a: number, b: number, f = 0.5) => smooth(seg(t, a, a + f)) * (1 - smooth(seg(t, b - f, b)));
/** 0→1 fall with a small bounce at the end. */
export const bounce = (x: number) => {
  if (x < 0.7) return (x / 0.7) ** 2;
  const u = (x - 0.7) / 0.3;
  return 1 - 0.09 * Math.sin(Math.PI * u) * (1 - u * 0.4);
};
/** Stable pseudo-random 0..1. */
export const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

export const MONO = "ui-monospace, 'SF Mono', Menlo, Consolas, monospace";
export const SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

export type V3 = [number, number, number];
type Std = THREE.MeshStandardMaterial;

export interface TextOpts { h: number; color?: string; sans?: boolean; pill?: string }
export interface Block { g: THREE.Group; mesh: THREE.Mesh<THREE.BufferGeometry, Std>; mat: Std }
export interface Tube { mesh: THREE.Mesh<THREE.BufferGeometry, Std>; tip: THREE.Mesh<THREE.BufferGeometry, Std>; curve: THREE.Curve<THREE.Vector3>; draw: (p: number) => void }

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

/** Builds and owns every geometry, texture and material of the stage. */
export class Kit {
  private geos = new Map<string, THREE.BufferGeometry>();
  private texs = new Map<string, { tex: THREE.CanvasTexture; aspect: number }>();
  private owned: { dispose: () => void }[] = [];

  own<T extends { dispose: () => void }>(x: T): T { this.owned.push(x); return x; }

  geo(key: string, make: () => THREE.BufferGeometry) {
    let g = this.geos.get(key);
    if (!g) this.geos.set(key, (g = make()));
    return g;
  }

  rounded(w: number, h: number, d: number, r = 0.16) {
    return this.geo(`r${w}|${h}|${d}|${r}`, () => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)));
  }

  mat(color: string, emissive = 0) {
    return this.own(new THREE.MeshStandardMaterial({ color, roughness: 0.68, metalness: 0, emissive: color, emissiveIntensity: emissive }));
  }

  mesh(geo: THREE.BufferGeometry, color: string, emissive = 0) {
    const m = new THREE.Mesh(geo, this.mat(color, emissive));
    m.castShadow = m.receiveShadow = true;
    return m;
  }

  box(w: number, h: number, d: number, color: string, r?: number) { return this.mesh(this.rounded(w, h, d, r), color); }

  sphere(r: number, color: string, emissive = 0) {
    return this.mesh(this.geo(`s${r}`, () => new THREE.SphereGeometry(r, 32, 20)), color, emissive);
  }

  instanced(geo: THREE.BufferGeometry, n: number) {
    const m = new THREE.InstancedMesh(geo, this.own(new THREE.MeshStandardMaterial({ roughness: 0.72 })), n);
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    this.own(m);
    return m;
  }

  private texture(str: string, o: TextOpts) {
    const color = o.color ?? C.white;
    const key = `${str}|${color}|${o.sans}|${o.pill}`;
    const hit = this.texs.get(key);
    if (hit) return hit;
    const px = 104;
    const cv = document.createElement('canvas');
    const cx = cv.getContext('2d')!;
    const font = `${o.sans ? 650 : 700} ${px}px ${o.sans ? SANS : MONO}`;
    cx.font = font;
    const pad = o.pill ? 44 : 10;
    cv.width = Math.ceil(cx.measureText(str).width + pad * 2);
    cv.height = o.pill ? 168 : 128;
    cx.font = font;
    cx.textBaseline = 'middle';
    cx.textAlign = 'center';
    if (o.pill) {
      cx.beginPath();
      cx.roundRect(4, 4, cv.width - 8, cv.height - 8, 46);
      cx.fillStyle = 'rgba(20,22,29,0.9)';
      cx.fill();
      cx.lineWidth = 7;
      cx.strokeStyle = o.pill;
      cx.stroke();
    }
    cx.fillStyle = color;
    cx.fillText(str, cv.width / 2, cv.height / 2 + 5);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const e = { tex, aspect: cv.width / cv.height };
    this.texs.set(key, e);
    return e;
  }

  /** Flat text plane. `h` is the height of the texture in world units. */
  text(str: string, o: TextOpts) {
    const { tex, aspect } = this.texture(str, o);
    const m = new THREE.Mesh(
      this.geo('plane', () => new THREE.PlaneGeometry(1, 1)),
      this.own(new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false })),
    );
    m.scale.set(o.h * aspect, o.h, 1);
    m.renderOrder = 2;
    return m;
  }

  /** Text that always faces the camera, inside a group so it can be popped by scale. */
  label(str: string, o: TextOpts, onTop = false) {
    const { tex, aspect } = this.texture(str, o);
    const s = new THREE.Sprite(this.own(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: !onTop, toneMapped: false })));
    s.scale.set(o.h * aspect, o.h, 1);
    s.renderOrder = 5;
    const g = new THREE.Group();
    g.add(s);
    return g;
  }

  /** A toy block with optional text on its front face. Origin is the block's centre. */
  block(w: number, h: number, d: number, color: string, text?: string, textH = h * 0.8, textColor: string = C.ink): Block {
    const g = new THREE.Group();
    const mesh = this.box(w, h, d, color);
    g.add(mesh);
    if (text !== undefined) {
      const tx = this.text(text, { h: textH, color: textColor });
      tx.position.z = d / 2 + 0.02;
      g.add(tx);
    }
    return { g, mesh, mat: mesh.material };
  }

  /** Soft additive halo. */
  glow(color: string, size: number) {
    let e = this.texs.get('glow');
    if (!e) {
      const cv = document.createElement('canvas');
      cv.width = cv.height = 128;
      const cx = cv.getContext('2d')!;
      const gr = cx.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, 'rgba(255,255,255,0.85)');
      gr.addColorStop(0.35, 'rgba(255,255,255,0.28)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      cx.fillStyle = gr;
      cx.fillRect(0, 0, 128, 128);
      this.texs.set('glow', (e = { tex: new THREE.CanvasTexture(cv), aspect: 1 }));
    }
    const s = new THREE.Sprite(this.own(new THREE.SpriteMaterial({ map: e.tex, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })));
    s.scale.set(size, size, 1);
    s.renderOrder = 3;
    return s;
  }

  /** A glowing tube that can be drawn from 0 to 1, with a cone (or nothing) at its tip. */
  tube(curve: THREE.Curve<THREE.Vector3>, color: string, r = 0.1, arrow = true, segs = 48): Tube {
    const geo = this.own(new THREE.TubeGeometry(curve, segs, r, 8));
    const mesh = this.mesh(geo, color, 0.45);
    const tip = this.mesh(this.geo(`cone${r}`, () => new THREE.ConeGeometry(r * 3.2, r * 7, 16)), color, 0.45);
    const up = new THREE.Vector3(0, 1, 0);
    const draw = (p: number) => {
      mesh.visible = p > 0.01;
      tip.visible = arrow && mesh.visible;
      geo.setDrawRange(0, Math.round(p * segs) * 8 * 6);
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
