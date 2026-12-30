import * as THREE from 'three';
import { buildBeats, type Beat } from './beats';
import { C, col, Kit, lerp, rnd, seg, smooth, type V3 } from './kit';
import { floorDrawings } from './doodles';

/** Distance between two stops on the tabletop. */
const GAP = 40;
const FOV = 26;

/** Camera script: time, stop, look-at (local to the stop), azimuth and elevation in degrees, distance. */
type Shot = [t: number, stop: number, x: number, y: number, z: number, az: number, el: number, dist: number];
const SHOTS: Shot[] = [
  [0, 0, -13.2, 4.4, 0, 14, 12, 27],
  [2.8, 0, -12.2, 4.4, 0, 12, 14, 28],
  [5, 0, 1, 3.9, 0, 10, 20, 48],
  [13.6, 0, 1.4, 3.8, 0, 20, 23, 46],
  [16.4, 1, -2, 2.4, 0, 28, 24, 32],
  [21, 1, 1.4, 2.6, 0, 18, 24, 32],
  [23, 1, -5.4, 4.2, 0, 8, 17, 28],
  [28.4, 1, -5, 4.2, 0, 14, 19, 28],
  [30.6, 1, 6.4, 3.8, 0, 12, 21, 36],
  [35, 1, 7, 3.8, 0, 18, 23, 36],
  [38.6, 1, 8.5, 1.6, -5, 26, 36, 54],
  [41.6, 2, 0, 3, 0.6, 22, 23, 34],
  [47, 2, 0, 4.7, 0.6, 10, 20, 36],
  [54.8, 2, 0, 4.7, 0.6, 18, 22, 36],
  [57.6, 2, 0, 5.4, 0, 20, 13, 42],
  [63.8, 2, 0, 5.4, 0, -12, 14, 41],
  [66.6, 3, 0.6, 3, 0, 10, 26, 36],
  [71, 3, 0.6, 3.6, 0, 12, 25, 34],
  [73.4, 3, 0.4, 4.2, 0, 12, 27, 36],
  [79, 3, 0.4, 4.2, 0, 17, 27, 36],
  [82, 3, 0, 3.6, 0, 14, 16, 34],
  [88.8, 3, 0, 3.6, 0, -8, 18, 34],
  [91.6, 4, 0, 3.6, 0, 6, 27, 42],
  [106, 4, 0, 3.7, 0, 14, 27, 42],
  [108, 4, -2.2, 2.6, 0, 8, 27, 42],
  [113.8, 4, -2.2, 2.6, 0, -2, 22, 41],
  [116.4, 5, -3.2, 3.6, 0, 16, 18, 31],
  [122.8, 5, -1.4, 3.6, 0, 8, 20, 32],
  [125.4, 5, 18, 2.9, 0, 10, 22, 37],
  [133.8, 5, 18, 2.9, 0, 20, 23, 36],
  [136.4, 6, 1.8, 4.1, 0, 10, 14, 38],
  [150.2, 6, 1.8, 4.1, 0, 15, 17, 38],
  [153.8, 6, 2, 3.6, -3, 20, 28, 47],
  [156.4, 7, 0, 5, 0, 10, 11, 39],
  [163.4, 7, 0, 5, 0, -8, 13, 39],
  [165.4, 7, 0.2, 0.8, 0, -6, 38, 41],
  [168.9, 7, 0.2, 0.8, 0, 6, 36, 41],
  [171.4, 8, 6, 5.4, 0, 14, 15, 43],
  [174.2, 8, 6, 5.4, 0, 12, 16, 43],
  [177, 8, 11.2, 5.1, 0, 12, 16, 49],
  [180, 8, 11.4, 5.1, 0, 16, 18, 49],
];

/** Colour of the light that pools under each stop. */
const POOL = [C.blue, C.purple, C.amber, C.mint, C.purple, C.coral, C.purple, C.blue, C.mint];

/** Owns the renderer and the whole tabletop; `render(t)` draws the exact frame for time t. */
export class World {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, 16 / 9, 4, 170);
  private kit = new Kit();
  private beats: Beat[];
  private key = new THREE.DirectionalLight('#ffeed2', 2.5);
  private stars: THREE.Points;
  private pool: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private W = 1; private H = 1;
  private look = new THREE.Vector3();
  private v = new THREE.Vector3();

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.scene.background = new THREE.Color(C.bg);
    this.scene.fog = new THREE.Fog(C.bg, 48, 92);

    this.scene.add(new THREE.HemisphereLight('#d3dcff', '#4a4672', 1.9));
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(2048, 2048);
    this.key.shadow.radius = 5;
    this.key.shadow.bias = -0.0006;
    this.key.shadow.normalBias = 0.04;
    Object.assign(this.key.shadow.camera, { left: -26, right: 26, top: 22, bottom: -22, near: 5, far: 80 });
    this.scene.add(this.key, this.key.target);

    this.scene.add(this.paper());
    // a soft pool of coloured light that travels with the camera from stop to stop
    const halo = this.kit.glow(C.white, 1).material.map!;
    this.pool = new THREE.Mesh(this.kit.geo('pool', () => new THREE.PlaneGeometry(1, 1)), this.kit.own(new THREE.MeshBasicMaterial({ map: halo, transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })));
    this.pool.rotation.x = -Math.PI / 2;
    this.pool.scale.set(46, 30, 1);
    this.scene.add(this.pool);
    // chalk dust in the night air
    const n = 260, p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) p.set([(rnd(i) - 0.5) * 110, rnd(i + 300) * 26 + 0.5, -8 - rnd(i + 600) * 46], i * 3);
    const sg = this.kit.own(new THREE.BufferGeometry());
    sg.setAttribute('position', new THREE.BufferAttribute(p, 3));
    this.stars = new THREE.Points(sg, this.kit.own(new THREE.PointsMaterial({ map: halo, color: '#fff3d6', size: 0.5, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })));
    this.stars.frustumCulled = false;
    this.scene.add(this.stars);

    this.beats = buildBeats(this.kit);
    this.beats.forEach((b, i) => { b.g.position.x = i * GAP; this.scene.add(b.g); });
    floorDrawings(this.kit).forEach((m, i) => { m.position.x += i * GAP; this.scene.add(m); });
  }

  /** Night-ink paper: grain and a faint dot grid, drawn in the shader so it never tiles or blurs. */
  private paper() {
    const mat = this.kit.own(new THREE.MeshLambertMaterial({ color: C.floor }));
    mat.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvW = (modelMatrix * vec4(position, 1.0)).xz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec2 vW;
        float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float n2(vec2 x) { vec2 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(h2(i), h2(i + vec2(1,0)), f.x), mix(h2(i + vec2(0,1)), h2(i + vec2(1,1)), f.x), f.y); }`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          vec2 q = mod(vW, 400.0);
          float grain = n2(q * 9.0) * 0.6 + n2(q * vec2(2.0, 21.0)) * 0.4;
          float smear = n2(q * 0.22) * 0.6 + n2(q * vec2(0.7, 0.35) + 9.0) * 0.4;
          diffuseColor.rgb *= 0.84 + 0.2 * grain + 0.22 * smear;
          vec2 c = abs(fract(q / 2.0) - 0.5) * 2.0;
          float r = length(c), px = 0.0022 * vViewPosition.z;
          totalEmissiveRadiance += vec3(0.62, 0.62, 0.7) * (1.0 - smoothstep(0.045 + px * 0.4, 0.045 + px * 1.4, r)) * 0.42 * (1.0 - smoothstep(38.0, 70.0, vViewPosition.z));`);
    };
    const m = new THREE.Mesh(this.kit.geo('paper', () => new THREE.PlaneGeometry(700, 260)), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(200, 0, 0);
    m.receiveShadow = true;
    return m;
  }

  resize(w: number, h: number) {
    this.W = w; this.H = h;
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.renderer.setSize(w, h, false);
  }

  /** Where a point of stop `stop` lands on the stage, in 0..1 of the whole box (call after render). */
  project(stop: number, p: V3, cover: number): [number, number] {
    this.v.set(p[0] + stop * GAP, p[1], p[2]).project(this.camera);
    return [(this.v.x + 1) / 2, ((1 - this.v.y) / 2) * (1 - cover)];
  }

  private aim(t: number, still: boolean) {
    let i = 0;
    while (i < SHOTS.length - 2 && SHOTS[i + 1]![0] <= t) i++;
    const a = SHOTS[i]!, b = SHOTS[i + 1]!;
    const p = smooth(seg(t, a[0], b[0]));
    const moving = a[1] !== b[1] ? Math.sin(Math.PI * p) : 0;
    const sway = still ? 0 : 1;
    this.look.set(lerp(a[2] + a[1] * GAP, b[2] + b[1] * GAP, p), lerp(a[3], b[3], p), lerp(a[4], b[4], p));
    const az = THREE.MathUtils.degToRad(lerp(a[5], b[5], p) + sway * Math.sin(t * 0.35) * 1.2);
    const el = THREE.MathUtils.degToRad(lerp(a[6], b[6], p) + moving * 5 + sway * Math.sin(t * 0.27 + 1) * 0.6);
    const d = lerp(a[7], b[7], p) * lerp(0.95, 0.8, smooth(seg(this.look.x, -12, 1))) * (this.W < 620 ? 1.09 : 1) + moving * 6;
    this.camera.position.set(
      this.look.x + d * Math.cos(el) * Math.sin(az),
      this.look.y + d * Math.sin(el),
      this.look.z + d * Math.cos(el) * Math.cos(az),
    );
    this.camera.lookAt(this.look);
  }

  /** `cover` is the share of the stage height (from the bottom) that the code panel hides. */
  render(t: number, still: boolean, cover: number) {
    const vh = this.H * (1 - cover);
    this.camera.aspect = this.W / vh;
    // lift the picture a little, clear of the caption
    this.camera.setViewOffset(this.W, vh, 0, vh * 0.055 * Math.min(1, cover * 8), this.W, vh);
    this.aim(t, still);
    const s = Math.max(0, Math.min(8, this.look.x / GAP)), i0 = Math.floor(s);
    this.pool.position.set(this.look.x, 0.03, -1);
    this.pool.material.color.copy(col(POOL[i0]!)).lerp(col(POOL[Math.min(8, i0 + 1)]!), smooth(s - i0));
    this.stars.position.set(this.look.x, still ? 0 : Math.sin(t * 0.2) * 0.8, 0);
    this.stars.rotation.y = still ? 0 : Math.sin(t * 0.05) * 0.06;
    this.key.target.position.set(this.look.x, 0, this.look.z);
    this.key.position.set(this.look.x - 14, 30, this.look.z + 20);
    this.beats.forEach((b, i) => {
      const sink = i === 8 ? 0 : seg(t, b.to - 0.3, b.to + 1.1);
      b.g.visible = t > b.from - 1.2 && sink < 1;
      if (!b.g.visible) return;
      b.g.position.y = -(sink ** 2) * 13;
      // start building a little early, while the camera is still on its way, then ease back into sync
      b.update(i === 0 ? t : t + 1.1 * (1 - seg(t, b.from + 0.2, b.from + 3.2)));
    });
    this.renderer.setViewport(0, this.H - vh, this.W, vh);
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.kit.dispose();
    this.key.dispose();
    this.renderer.dispose();
  }
}
