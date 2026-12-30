import * as THREE from 'three';
import { Pen, textW } from './pen';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/* ---------- palette ---------- */
export const C = {
  bg: '#121425', floor: '#20243b', slate: '#4d5580', deep: '#2c3252', ink: '#15172a', white: '#f6eedb', grey: '#c2bdae',
  blue: '#4c8cf0', amber: '#f4a63c', purple: '#9569ea', mint: '#34ba7c', coral: '#ee6250', pink: '#f08bb0',
} as const;
/** The same marker colours, lifted so thin lettering stays bright on the dark paper. */
export const TX = { blue: '#8fbcff', amber: '#ffca6e', purple: '#c7a8ff', mint: '#77e4ae', coral: '#ff988a' } as const;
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

export type V3 = [number, number, number];
export type Std = THREE.MeshLambertMaterial;

export interface TextOpts { h: number; color?: string; pill?: string }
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

/** Adds chalk edges and faint marker strokes to a material. Lines live in the shader, so they cost no extra objects. */
export function chalk(m: Std, half: V3 = [0, 0, 0], ink = 1, glow = 0): Std {
  const uHalf = { value: new THREE.Vector3(...half) };
  m.customProgramCacheKey = () => 'chalk';
  m.onBeforeCompile = (s) => {
    s.uniforms.uHalf = uHalf;
    s.uniforms.uInk = { value: new THREE.Vector2(ink, glow) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; varying vec3 vS;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        mat4 mm = modelMatrix;
        #ifdef USE_INSTANCING
          mm = modelMatrix * instanceMatrix;
        #endif
        vS = vec3(length(mm[0].xyz), length(mm[1].xyz), length(mm[2].xyz));
        vP = position * vS;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vP; varying vec3 vS; uniform vec3 uHalf; uniform vec2 uInk;
      float h3(vec3 p) { p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
                   mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += diffuseColor.rgb * uInk.y;
        float edge = 0.0;
        if (uHalf.x > 0.0) {
          vec3 dd = uHalf * vS - abs(vP);
          float lo = min(dd.x, min(dd.y, dd.z)), hi = max(dd.x, max(dd.y, dd.z));
          float mid = dd.x + dd.y + dd.z - lo - hi;
          float w = max(0.06, 0.0021 * vViewPosition.z);
          float wob = 0.02 * sin(dot(vP, vec3(3.1, 2.7, 3.7))) + 0.012 * sin(dot(vP, vec3(9.1, -7.7, 8.3)));
          edge = 1.0 - smoothstep(w * 0.6, w, abs(mid - 0.07 + wob));
          float str = n3(vec3((vP.x + vP.y * 0.8 + vP.z * 0.8) * 4.2, (vP.y - vP.x) * 0.35, vP.z * 0.35));
          float sh = 0.86 + 0.24 * str;
          diffuseColor.rgb *= sh; totalEmissiveRadiance *= sh;
        } else if (uHalf.x < 0.0) {
          float rim = 1.0 - abs(dot(normal, normalize(vViewPosition)));
          edge = smoothstep(0.62, 0.74, rim);
        }
        edge *= uInk.x * 0.5 * (1.0 + 1.0 * smoothstep(0.25, 0.6, n3(vP * 13.0)));
        diffuseColor.rgb *= 1.0 - edge * 0.9;
        totalEmissiveRadiance = mix(totalEmissiveRadiance, vec3(0.92, 0.85, 0.7), edge * 0.86);`);
  };
  return m;
}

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
    const g = this.geo(`r${w}|${h}|${d}|${r}`, () => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)));
    g.userData.half = [w / 2, h / 2, d / 2];
    return g;
  }

  /** `half` turns on the hand-drawn edges: a box's half sizes, or [-1, 0, 0] for a chalk rim on round things. */
  mat(color: string, emissive = 0, half: V3 = [0, 0, 0]) {
    const m = this.own(new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: emissive }));
    return chalk(m, half, 1, emissive ? 0 : 0.28);
  }

  mesh(geo: THREE.BufferGeometry, color: string, emissive = 0) {
    const m = new THREE.Mesh(geo, this.mat(color, emissive, geo.userData.half as V3 | undefined));
    m.castShadow = m.receiveShadow = true;
    return m;
  }

  box(w: number, h: number, d: number, color: string, r = 0.16) { return this.mesh(this.rounded(w, h, d, r), color); }

  sphere(r: number, color: string, emissive = 0) {
    const g = this.geo(`s${r}`, () => new THREE.SphereGeometry(r, 36, 24));
    g.userData.half = [-1, 0, 0];
    return this.mesh(g, color, emissive);
  }

  instanced(geo: THREE.BufferGeometry, n: number, ink = 1, glow = 0.24) {
    const m = new THREE.InstancedMesh(geo, chalk(this.own(new THREE.MeshLambertMaterial({})), geo.userData.half as V3 | undefined, ink, glow), n);
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    this.own(m);
    return m;
  }

  private texture(str: string, o: TextOpts) {
    const color = o.color ?? C.white;
    const key = `${str}|${color}|${o.pill}`;
    const hit = this.texs.get(key);
    if (hit) return hit;
    const px = 104;
    const cv = document.createElement('canvas');
    const pad = o.pill ? 46 : 14;
    cv.width = Math.ceil(textW(str, px) + pad * 2);
    cv.height = o.pill ? 168 : 128;
    const cx = cv.getContext('2d')!;
    const pen = new Pen(cx, 0, true);
    if (o.pill) pen.rect(9, 11, cv.width - 18, cv.height - 22, { c: o.pill, fill: 'rgba(17,19,36,0.94)', w: 8, r: 34, amp: 2.2, seed: str.length * 3 });
    pen.text(str, cv.width / 2, cv.height / 2 + (o.pill ? 31 : 33), px, { c: color, align: 'c', w: o.pill ? 11 : 13.5 });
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

  /** A chalk drawing lying on the floor, `w` x `d` world units; `draw` works in a space of 32 px per unit, origin in the centre. */
  decal(w: number, d: number, draw: (p: Pen) => void, opacity = 0.5) {
    const cv = document.createElement('canvas');
    cv.width = w * 32; cv.height = d * 32;
    const cx = cv.getContext('2d')!;
    cx.translate(cv.width / 2, cv.height / 2);
    draw(new Pen(cx, 0, true));
    const tex = this.own(new THREE.CanvasTexture(cv));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const geo = this.own(new THREE.PlaneGeometry(w, d));
    const m = new THREE.Mesh(geo, this.own(new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity, depthWrite: false, toneMapped: false })));
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.02;
    return m;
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
