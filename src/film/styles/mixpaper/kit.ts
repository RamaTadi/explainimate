import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { C as PEN, Pen, rnd, textW } from './pen';

/* ---------- marker palette, lighter than the pens so ink lettering reads on top ---------- */
export const C = {
  paper: PEN.paper, ink: PEN.ink, white: '#fffdf6', card: '#f1e2c0', kraft: '#e3cc9f', grey: '#ddd2ba',
  blue: '#7fb0fb', amber: '#ffb743', yellow: '#ffe25a', purple: '#b795f7', mint: '#6fd6a0', coral: '#f8887a', pink: '#ffb8c9',
} as const;
export const MARKERS = [C.blue, C.amber, C.purple, C.mint, C.coral, C.yellow];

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
/** 0 to 1 fall with a small bounce at the end. */
export const bounce = (x: number) => {
  if (x < 0.7) return (x / 0.7) ** 2;
  const u = (x - 0.7) / 0.3;
  return 1 - 0.09 * Math.sin(Math.PI * u) * (1 - u * 0.4);
};
export { rnd };

export type V3 = [number, number, number];
type Ink = THREE.MeshLambertMaterial;
export interface TextOpts { h: number; color?: string; tag?: string }
export interface Block { g: THREE.Group; mesh: THREE.Mesh<THREE.BufferGeometry, Ink>; mat: Ink }
export interface Tube { mesh: THREE.Mesh<THREE.BufferGeometry, Ink>; tip: THREE.Mesh<THREE.BufferGeometry, Ink>; curve: THREE.Curve<THREE.Vector3>; draw: (p: number) => void }
export interface Buddy { g: THREE.Group; pose: (t: number, walk: number) => void }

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

/** Shared by every inked material. `boil` steps a few times a second, so finished lines shimmer like hand-drawn film. */
export const INK = { boil: { value: 0 }, line: { value: 0.0019 } };

const SCALE = `
  vec3 inkS = vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));
  #ifdef USE_INSTANCING
    inkS *= vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
  #endif`;

/** Felt-tip colouring: flat fill with faint strokes, hatching in the shade and, on boxes, an ink line along every edge. */
const markerShader = (edges: boolean) => (s: THREE.WebGLProgramParametersWithUniforms) => {
  s.uniforms.uBoil = INK.boil;
  s.vertexShader = s.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vInkN;\nvarying vec3 vInkP;')
    .replace('#include <begin_vertex>', `#include <begin_vertex>\n${SCALE}\nvInkN = normal;\nvInkP = position * inkS;`);
  s.fragmentShader = s.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vInkN;\nvarying vec3 vInkP;\nuniform float uBoil;')
    .replace('#include <opaque_fragment>', `
      vec3 base = diffuseColor.rgb;
      float lit = dot(reflectedLight.directDiffuse, vec3(1.0)) / max(dot(base, vec3(1.0)), 1e-3);
      float shade = 1.0 - smoothstep(0.05, 0.34, lit);
      vec3 q = vInkP;
      float d1 = q.x + q.y * 0.9 + q.z * 0.8;
      vec3 c = mix(base, vec3(1.0, 0.99, 0.95), 0.26 * smoothstep(0.58, 0.74, lit));
      float streak = sin(d1 * 7.5 + sin(q.y * 2.6 + q.x) * 0.8);
      c *= 1.0 - 0.045 * smoothstep(-0.1, 0.5, streak);
      c *= mix(vec3(1.0), vec3(0.66, 0.58, 0.68), shade);
      float hv = abs(fract((q.y + q.x * 0.6 - q.z * 0.9) * 2.4 + 0.12 * sin(d1 * 2.0 + uBoil)) - 0.5);
      float aa = max(fwidth(hv), 0.02);
      c = mix(c, ${glsl(C.ink)}, 0.3 * shade * (1.0 - smoothstep(0.07, 0.07 + aa * 1.5, hv)));
      ${edges ? `
      vec3 n = abs(normalize(vInkN));
      float m = max(n.x, max(n.y, n.z));
      float th = 0.835 + 0.03 * sin(d1 * 3.1 + uBoil * 2.1) + 0.02 * sin(d1 * 8.0 - uBoil);
      float w = max(fwidth(m), 0.015);
      c = mix(c, ${glsl(C.ink)}, 0.9 * (1.0 - smoothstep(th - w, th + w, m)));` : ''}
      outgoingLight = c;
      #include <opaque_fragment>`);
};
function glsl(hex: string) { const c = new THREE.Color(hex); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; }

/** Pushes a back-facing copy of the shape outwards by a constant number of screen pixels: an ink outline. */
const outlineShader = (s: THREE.WebGLProgramParametersWithUniforms) => {
  s.uniforms.uLine = INK.line;
  s.vertexShader = s.vertexShader
    .replace('#include <common>', '#include <common>\nuniform float uLine;')
    .replace('#include <begin_vertex>', `#include <begin_vertex>\n${SCALE}
      vec4 inkV = vec4(position, 1.0);
      #ifdef USE_INSTANCING
        inkV = instanceMatrix * inkV;
      #endif
      inkV = modelViewMatrix * inkV;
      float big = max(inkS.x, max(inkS.y, inkS.z));
      transformed += normal / max(inkS, vec3(0.001)) * uLine * -inkV.z * smoothstep(0.02, 0.35, big);`);
};

/** Dot-grid paper that shadows fall on as a soft wash with pencil hatching. */
const paperShader = (s: THREE.WebGLProgramParametersWithUniforms) => {
  s.vertexShader = s.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vW;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(position, 1.0)).xyz;');
  s.fragmentShader = s.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vW;')
    .replace('#include <opaque_fragment>', `
      float lit = dot(reflectedLight.directDiffuse, vec3(1.0)) / max(dot(diffuseColor.rgb, vec3(1.0)), 1e-3);
      float shade = 1.0 - smoothstep(0.1, 0.7, lit);
      vec3 c = diffuseColor.rgb;
      vec2 cell = fract(vW.xz / 1.7) - 0.5;
      float r = length(cell) * 1.7, f = fwidth(vW.x) + fwidth(vW.z);
      c = mix(c, ${glsl('#b59f74')}, 0.6 * (1.0 - smoothstep(0.05, 0.05 + f, r)) * (1.0 - smoothstep(0.08, 0.3, f)));
      c *= mix(vec3(1.0), vec3(0.83, 0.72, 0.6), shade);
      float h = abs(fract((vW.x + vW.z * 0.8 + 0.1 * sin(vW.x * 2.0)) * 1.9) - 0.5);
      c = mix(c, ${glsl('#8a6f4c')}, 0.32 * shade * (1.0 - smoothstep(0.07, 0.07 + max(fwidth(h) * 1.5, 0.02), h)));
      outgoingLight = c;
      #include <opaque_fragment>`);
};

/** Builds and owns every geometry, texture and material of the stage. */
export class Kit {
  private geos = new Map<string, THREE.BufferGeometry>();
  private texs = new Map<string, { tex: THREE.CanvasTexture; aspect: number }>();
  private owned: { dispose: () => void }[] = [];
  private line: THREE.MeshBasicMaterial;

  constructor() {
    this.line = this.own(new THREE.MeshBasicMaterial({ color: C.ink, side: THREE.BackSide }));
    this.line.onBeforeCompile = outlineShader;
  }

  own<T extends { dispose: () => void }>(x: T): T { this.owned.push(x); return x; }

  geo(key: string, make: () => THREE.BufferGeometry) {
    let g = this.geos.get(key);
    if (!g) this.geos.set(key, (g = make()));
    return g;
  }
  rounded(w: number, h: number, d: number, r = 0.14) {
    return this.geo(`r${w}|${h}|${d}|${r}`, () => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)));
  }

  mat(color: string, edges = false): Ink {
    const m = this.own(new THREE.MeshLambertMaterial({ color }));
    m.onBeforeCompile = markerShader(edges);
    m.customProgramCacheKey = () => `marker${edges}`;
    return m;
  }

  paper() {
    const m = this.own(new THREE.MeshLambertMaterial({ color: C.paper }));
    m.onBeforeCompile = paperShader;
    m.customProgramCacheKey = () => 'paper';
    return m;
  }

  mesh(geo: THREE.BufferGeometry, color: string, edges = false, outline = true) {
    const m = new THREE.Mesh(geo, this.mat(color, edges));
    m.castShadow = m.receiveShadow = true;
    if (outline) m.add(new THREE.Mesh(geo, this.line));
    return m;
  }
  box(w: number, h: number, d: number, color: string, r?: number) { return this.mesh(this.rounded(w, h, d, r), color, true); }
  sphere(r: number, color: string) { return this.mesh(this.geo(`s${r}`, () => new THREE.SphereGeometry(r, 32, 20)), color); }

  /** Many copies of one box, outlined too. */
  instanced(geo: THREE.BufferGeometry, n: number) {
    const m = new THREE.InstancedMesh(geo, this.mat('#ffffff', true), n);
    const o = new THREE.InstancedMesh(geo, this.line, 1);
    o.instanceMatrix = m.instanceMatrix;
    o.count = n;
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = o.frustumCulled = false;
    m.add(o);
    this.own(m); this.own(o);
    return m;
  }

  /** Bakes a drawing made with the pen into a texture. Drawing units are 100 = one line of text. */
  private bake(key: string, w: number, h: number, draw: (p: Pen, g: CanvasRenderingContext2D) => void) {
    const hit = this.texs.get(key);
    if (hit) return hit;
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(w); cv.height = Math.ceil(h);
    const g = cv.getContext('2d')!;
    draw(new Pen(g, 0, false), g);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const e = { tex, aspect: cv.width / cv.height };
    this.texs.set(key, e);
    return e;
  }

  private lettering(str: string, o: TextOpts) {
    const pad = o.tag ? 40 : 14, w = textW(str, 100) + pad * 2, h = o.tag ? 148 : 124;
    return this.bake(`${str}|${o.color}|${o.tag}`, w, h, (p) => {
      if (o.tag) p.rect(8, 8, w - 18, h - 20, { fill: o.tag, w: 6.5, r: 16, amp: 1.6 });
      p.text(str, w / 2, o.tag ? 103 : 88, 100, { align: 'c', c: o.color, w: o.tag ? 10 : 12 });
    });
  }

  private plane(e: { tex: THREE.Texture; aspect: number }, h: number) {
    const m = new THREE.Mesh(
      this.geo('plane', () => new THREE.PlaneGeometry(1, 1)),
      this.own(new THREE.MeshBasicMaterial({ map: e.tex, transparent: true, depthWrite: false })),
    );
    m.scale.set(h * e.aspect, h, 1);
    m.renderOrder = 2;
    return m;
  }
  private sprite(e: { tex: THREE.Texture; aspect: number }, h: number, onTop: boolean) {
    const s = new THREE.Sprite(this.own(new THREE.SpriteMaterial({ map: e.tex, transparent: true, depthWrite: false, depthTest: !onTop })));
    s.scale.set(h * e.aspect, h, 1);
    s.renderOrder = 5;
    return s;
  }

  /** Flat handwriting. `h` is the height of the line in world units. */
  text(str: string, o: TextOpts) { return this.plane(this.lettering(str, o), o.h); }

  /** Handwriting that always faces the camera, in a group so it can be popped by scale. `tag` puts it on a paper label. */
  label(str: string, o: TextOpts, onTop = false) {
    const g = new THREE.Group();
    g.add(this.sprite(this.lettering(str, o), o.h, onTop));
    return g;
  }

  /** A block with optional handwriting on its front face. Origin is the block's centre. */
  block(w: number, h: number, d: number, color: string, text?: string, textH = h * 0.85, textColor: string = C.ink): Block {
    const g = new THREE.Group();
    const mesh = this.box(w, h, d, color);
    g.add(mesh);
    if (text !== undefined) {
      const tx = this.text(text, { h: textH, color: textColor });
      tx.position.z = d / 2 + 0.03;
      g.add(tx);
    }
    return { g, mesh, mat: mesh.material };
  }

  /** Comic "look here" ticks around a point. */
  burst(color: string, size: number) {
    const e = this.bake(`burst${color}`, 256, 256, (p) => {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + 0.2, r = i % 2 ? 88 : 94, s = i % 2 ? 108 : 120;
        p.line(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 128 + Math.cos(a) * s, 128 + Math.sin(a) * s, { c: color, w: 9, amp: 0.8, seed: i });
      }
    });
    return this.sprite(e, size, true);
  }

  /** An inked arrow that can be drawn from 0 to 1, with a cone at its tip. */
  tube(curve: THREE.Curve<THREE.Vector3>, color: string, r = 0.12, arrow = true, segs = 48): Tube {
    const geo = this.own(new THREE.TubeGeometry(curve, segs, r, 8));
    const mesh = this.mesh(geo, color);
    const tip = this.mesh(this.geo(`cone${r}`, () => new THREE.ConeGeometry(r * 3, r * 6.4, 16)), color);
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

  /** "Bit", the little box from the sketchbook, in three dimensions. Feet at the origin. */
  buddy(): Buddy {
    const g = new THREE.Group(), body = new THREE.Group();
    body.add(this.box(1.5, 1.4, 1.1, C.yellow, 0.26));
    const face = (blink: boolean) => {
      const m = this.plane(this.bake(`face${blink}`, 200, 160, (p, c) => {
        c.fillStyle = C.ink;
        for (const e of [-1, 1]) {
          c.fillStyle = C.ink; c.beginPath(); c.ellipse(100 + e * 34, 62, 12, blink ? 3 : 18, 0, 0, 7); c.fill();
          c.fillStyle = 'rgba(244,110,96,0.55)'; c.beginPath(); c.ellipse(100 + e * 66, 98, 15, 10, 0, 0, 7); c.fill();
        }
        p.curve([[74, 100], [100, 122], [126, 100]], { w: 9, amp: 0.4 });
      }), 1.05);
      m.position.z = 0.58;
      body.add(m);
      return m;
    };
    const open = face(false), shut = face(true);
    const limb = (x: number, len: number) => {
      const j = new THREE.Group(), m = this.box(0.2, len, 0.2, C.ink, 0.08);
      m.position.y = -len / 2;
      j.add(m);
      j.position.x = x;
      return j;
    };
    const legs = [limb(-0.36, 0.55), limb(0.36, 0.55)], arms = [limb(-0.84, 0.7), limb(0.84, 0.7)];
    legs.forEach((l) => { l.position.y = 0.55; g.add(l); });
    arms.forEach((a) => { a.position.y = 0.1; body.add(a); });
    g.add(body);
    return {
      g,
      pose: (t, walk) => {
        const s = Math.sin(t * 11) * walk, idle = Math.sin(t * 2.4);
        body.position.y = 1.2 + Math.abs(s) * 0.14 + idle * 0.03;
        body.rotation.z = s * 0.07;
        legs[0]!.rotation.x = s * 0.8; legs[1]!.rotation.x = -s * 0.8;
        arms[0]!.rotation.z = -0.5 - Math.abs(s) * 0.5; arms[1]!.rotation.z = lerp(2.35 + Math.sin(t * 6) * 0.25, 0.5 + Math.abs(s) * 0.5, walk);
        const b = (t * 0.37) % 1 > 0.95;
        open.visible = !b; shut.visible = b;
      },
    };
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
