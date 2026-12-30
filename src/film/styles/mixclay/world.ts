import * as THREE from 'three';
import { arrays, growth, hook, ram, type Beat } from './beats-a';
import { bigO, graph, hash, linked, orders } from './beats-b';
import { C, clamp, lerp, rnd, seg, sideOn, smooth } from './ease';
import { col, Kit } from './kit';

/** Distance between two stops on the tabletop. */
const GAP = 58;
const FOV = 30;

/** Camera script: time, stop, look-at (local to the stop), azimuth and elevation in degrees, distance. */
type Shot = [t: number, stop: number, x: number, y: number, z: number, az: number, el: number, dist: number];
const SHOTS: Shot[] = [
  [0, 0, -6.8, 4.6, 0, 34, 7, 27],
  [3.8, 0, -6.6, 4.4, 0, 14, 12, 25],
  [5.4, 0, -3.4, 3.7, 0, 8, 17, 33],
  [7.4, 0, -2.8, 3.6, 0, 14, 18, 33],
  [8.4, 0, 2, 3.4, 0, 4, 18, 34],
  [10.2, 0, 3, 3.4, 0, 0, 19, 34],
  [11.4, 0, 8, 3.2, 0, -14, 18, 33],
  [14.2, 0, 4.6, 2.8, 0, 14, 22, 40],
  [16.4, 1, -3.4, 1.8, 0, 32, 26, 43],
  [20.6, 1, -1.5, 2, 0, -8, 24, 44],
  [22.6, 1, -6, 4.2, 0, -20, 15, 30],
  [28, 1, -5.8, 4.2, 0, 10, 18, 30],
  [30.4, 1, 0.6, 3.8, 0, 26, 22, 34],
  [35.4, 1, 1, 3.8, 0, 6, 20, 34],
  [38.8, 1, 0, 0.4, -4.6, 30, 40, 50],
  [41.2, 2, 0, 3, 0.6, 32, 22, 36],
  [46.6, 2, 0, 4.4, 0.6, 12, 17, 37],
  [54.4, 2, 0, 4.4, 0.6, -20, 20, 37],
  [57, 2, 0, 4.9, 0, -32, 10, 38],
  [64, 2, 0, 4.8, 0, 26, 13, 37],
  [66.6, 3, 0, 2.6, 0, 26, 28, 38],
  [71, 3, 0.4, 3.2, 0, 8, 24, 37],
  [73.4, 3, 0.2, 3.4, 0, -14, 30, 38],
  [79.2, 3, 0.2, 3.4, 0, 14, 28, 38],
  [81.6, 3, 0, 3.6, 0, 24, 14, 37],
  [89, 3, 0, 3.4, 0, -16, 18, 37],
  [91.6, 4, 1, 2.2, 0, 28, 28, 36],
  [98, 4, 1.2, 2.4, 0, 8, 26, 36],
  [105.6, 4, 0.8, 2.4, 0.6, -12, 25, 37],
  [108.4, 4, -0.8, 2.6, 0.6, -6, 25, 41],
  [114, 4, -0.8, 2.6, 0.6, 18, 22, 41],
  [116.2, 5, 0.6, 3.4, 0, 30, 16, 33],
  [122.8, 5, 0.8, 3.6, 0, -8, 19, 33],
  [125.2, 5, 24, 2.7, 0, -26, 18, 35],
  [134, 5, 24, 2.7, 0, 22, 22, 35],
  [136.4, 6, 1.2, 4.2, 0, 18, 11, 39],
  [150, 6, 1.2, 4.2, 0, -8, 15, 38],
  [154, 6, 1.2, 3.4, -2, 14, 27, 44],
  [156.4, 7, 0, 4.9, 0, 18, 7, 34],
  [162.8, 7, 0, 4.9, 0, -14, 12, 34],
  [165, 7, 0.2, 0.6, 0, -18, 42, 40],
  [169, 7, 0.2, 0.6, 0, 14, 36, 39],
  [171, 8, 6.6, 4.4, 0, 26, 11, 36],
  [174.4, 8, 6.6, 4.4, 0, 14, 14, 36],
  [177, 8, 11, 4, 0, 4, 13, 42],
  [180, 8, 11.4, 4, 0, -10, 17, 44],
];

/** Owns the renderer and the whole tabletop; `render(t)` draws the exact frame for time t. */
export class World {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, 16 / 9, 4, 220);
  private kit = new Kit();
  private beats: Beat[];
  private key = new THREE.DirectionalLight('#ffe2b8', 2.5);
  private look = new THREE.Vector3();
  private v = new THREE.Vector3();
  private sun: THREE.Mesh;
  private w = 1;
  private h = 1;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.scene.background = new THREE.Color(C.air);
    this.scene.fog = new THREE.Fog(C.air, 48, 104);

    this.scene.add(new THREE.HemisphereLight('#fff0dc', '#a8694a', 1.7));
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(2048, 2048);
    this.key.shadow.radius = 5;
    this.key.shadow.bias = -0.0006;
    this.key.shadow.normalBias = 0.05;
    Object.assign(this.key.shadow.camera, { left: -28, right: 28, top: 24, bottom: -24, near: 5, far: 90 });
    this.scene.add(this.key, this.key.target);

    this.table();
    this.sun = new THREE.Mesh(this.kit.geo('sun', () => new THREE.CircleGeometry(9, 64)), this.kit.own(new THREE.MeshBasicMaterial({ color: '#f3c489', fog: false })));
    this.scene.add(this.sun);
    this.props();

    this.beats = [hook, ram, arrays, growth, linked, orders, hash, graph, bigO].map((f) => f(this.kit));
    this.beats.forEach((b, i) => { b.g.position.x = i * GAP; this.scene.add(b.g); });
  }

  /** Sand with speckles, plus rake lines circling every stop like a zen garden. */
  private table() {
    const n = 512, cv = document.createElement('canvas');
    cv.width = cv.height = n;
    const g = cv.getContext('2d')!;
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, n, n);
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = i % 3 ? `rgba(120,70,40,${0.05 + rnd(i) * 0.16})` : 'rgba(255,240,205,0.6)';
      const r = 0.6 + rnd(i + 0.5) * 1.5;
      g.fillRect(rnd(i + 7000) * n, rnd(i + 9000) * n, r, r);
    }
    const tex = this.kit.own(new THREE.CanvasTexture(cv));
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(48, 14);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const sand = new THREE.Mesh(this.kit.geo('sand', () => new THREE.PlaneGeometry(820, 240)), this.kit.own(new THREE.MeshStandardMaterial({ color: C.sand, map: tex, roughness: 1 })));
    sand.rotation.x = -Math.PI / 2;
    sand.position.set(230, 0, 0);
    sand.receiveShadow = true;
    this.scene.add(sand);

    const rk = document.createElement('canvas');
    rk.width = rk.height = 1024;
    const q = rk.getContext('2d')!;
    q.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const r = 235 + i * 30;
      for (const [off, c] of [[0, 'rgba(150,98,58,0.55)'], [4, 'rgba(255,238,200,0.5)']] as const) {
        q.strokeStyle = c;
        q.lineWidth = 5;
        q.beginPath();
        const a0 = rnd(i + 3) * 6, span = 4.6 + rnd(i + 8) * 1.2;
        for (let k = 0; k <= 120; k++) {
          const a = a0 + (k / 120) * span, w = r + 4 * Math.sin(a * 5 + i) + 2.5 * Math.sin(a * 11 + i * 2) + off;
          const x = 512 + Math.cos(a) * w, y = 512 + Math.sin(a) * w;
          if (k) q.lineTo(x, y); else q.moveTo(x, y);
        }
        q.stroke();
      }
    }
    const rakeTex = this.kit.own(new THREE.CanvasTexture(rk));
    rakeTex.colorSpace = THREE.SRGBColorSpace;
    rakeTex.anisotropy = 8;
    const rakeMat = this.kit.own(new THREE.MeshBasicMaterial({ map: rakeTex, transparent: true, depthWrite: false }));
    for (const x of Array.from({ length: 9 }, (_, i) => i * GAP + (i === 5 ? 24 : i === 0 || i === 8 ? 3 : 0))) {
      const m = new THREE.Mesh(this.kit.geo('rake', () => new THREE.PlaneGeometry(52, 34)), rakeMat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, 0.02, 0);
      m.renderOrder = 1;
      this.scene.add(m);
    }
  }

  /** Clay hills, arches, pots and cacti far enough back to frame the action without joining it. */
  private props() {
    const k = this.kit;
    const hills = k.mob(k.geo('hill', () => new THREE.SphereGeometry(1, 40, 24)), 58, false);
    hills.m.castShadow = false;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion();
    for (let i = 0; i < 58; i++) {
      const back = i % 2;
      const x = -46 + i * 9.6 + rnd(i) * 5, r = 9 + rnd(i + 40) * 8;
      m.compose(new THREE.Vector3(x, -1, back ? -52 - rnd(i + 9) * 8 : -36 - rnd(i + 9) * 5), q, new THREE.Vector3(r, (back ? 10 : 5) + rnd(i + 60) * 5, r * 0.6));
      hills.m.setMatrixAt(i, m);
      hills.m.setColorAt(i, new THREE.Color([C.rust, C.sage, C.blush, C.ochre, C.teal][i % 5]!).lerp(col(C.sand), 0.42));
    }
    this.scene.add(hills.m);

    const pot = (x: number, z: number, s: number, c: string) => {
      const p = k.lathe('pot', [[0, 0], [1, 0.05], [1.55, 1.1], [1.3, 2.2], [0.75, 2.8], [0.95, 3.2], [0.8, 3.15], [0.6, 2.7]], c);
      p.position.set(x, 0, z); p.scale.setScalar(s); this.scene.add(p);
    };
    const cactus = (x: number, z: number, s: number) => {
      const g = new THREE.Group();
      const cap = (r: number, l: number) => k.mesh(k.geo(`cap${r}|${l}`, () => new THREE.CapsuleGeometry(r, l, 8, 18)), C.sage);
      const a = cap(0.75, 3); a.position.y = 2;
      const b = cap(0.42, 1.1); b.position.set(1.3, 2.6, 0);
      const c = cap(0.42, 0.7); c.position.set(-1.2, 2, 0);
      const f = k.ball(0.35, C.rust); f.position.set(0.1, 4.35, 0.1);
      g.add(a, b, c, f); g.position.set(x, 0, z); g.scale.setScalar(s); this.scene.add(g);
    };
    const arch = (x: number, z: number, s: number, c: string) => {
      const a = k.mesh(k.geo('arch', () => new THREE.TorusGeometry(3, 0.9, 14, 36, Math.PI)), c);
      a.position.set(x, 0, z); a.scale.setScalar(s); a.rotation.y = 0.2; this.scene.add(a);
    };
    for (let i = 0; i < 9; i++) {
      const X = i * GAP;
      pot(X - 15 - rnd(i) * 2, -13, 1.1 + rnd(i + 2) * 0.5, CLAYPOT[i % 4]!);
      cactus(X + 17 + rnd(i + 5) * 2, -15, 1 + rnd(i + 6) * 0.4);
      arch(X + (i % 2 ? 9 : -6), -22, 1.3 + rnd(i + 8) * 0.5, CLAYPOT[(i + 2) % 4]!);
      const st = k.ball(1.2, C.stone); st.position.set(X + 13.5, 0.3, -11.5); st.scale.set(1.2, 0.7, 1); this.scene.add(st);
    }
  }

  resize(w: number, h: number) {
    this.w = w; this.h = h;
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.kit.setSmall(w < 620);
  }

  private aim(t: number, still: boolean) {
    let i = 0;
    while (i < SHOTS.length - 2 && SHOTS[i + 1]![0] <= t) i++;
    const a = SHOTS[i]!, b = SHOTS[i + 1]!;
    const p = smooth(seg(t, a[0], b[0]));
    const moving = a[1] !== b[1] ? Math.sin(Math.PI * p) : 0;
    const sway = still ? 0 : 1;
    const small = this.w < 620;
    this.look.set(lerp(a[2] + a[1] * GAP, b[2] + b[1] * GAP, p), lerp(a[3], b[3], p), lerp(a[4], b[4], p));
    const az = THREE.MathUtils.degToRad(lerp(a[5], b[5], p) + sway * Math.sin(t * 0.35) * 1.4);
    const el = THREE.MathUtils.degToRad(lerp(a[6], b[6], p) + moving * 7 + sway * Math.sin(t * 0.27 + 1) * 0.7);
    const d = (lerp(a[7], b[7], p) + moving * 8) * (small ? 0.94 : 1);
    this.camera.position.set(
      this.look.x + d * Math.cos(el) * Math.sin(az),
      this.look.y + d * Math.sin(el),
      this.look.z + d * Math.cos(el) * Math.cos(az),
    );
    this.camera.lookAt(this.look);
    // slide the picture beside the monitor (wide) or above the code strip (phone)
    const dx = small ? -0.25 * (1 - smooth(seg(t, 3.1, 4.6))) : -0.19 * sideOn(t), dy = small ? 0.065 : 0;
    this.camera.setViewOffset(this.w, this.h, dx * this.w, dy * this.h, this.w, this.h);
    this.camera.updateMatrixWorld();
    this.sun.position.set(this.look.x + 14 - Math.sin(az) * 60, 13, -78);
  }

  /** Draws the frame and returns where the running line's target sits on screen (0..1), if there is one. */
  render(t: number, still: boolean): { x: number; y: number } | null {
    this.aim(t, still);
    this.key.target.position.set(this.look.x, 0, this.look.z);
    this.key.position.set(this.look.x - 18, 30, this.look.z + 18);
    let spot: { x: number; y: number } | null = null;
    this.beats.forEach((b, i) => {
      const sink = i === 8 ? 0 : seg(t, b.to - 0.4, b.to + 0.8);
      b.g.visible = t > b.from - 1.4 && sink < 1;
      if (!b.g.visible) return;
      b.g.position.y = -(sink ** 2) * 14;
      b.update(t);
      const f = t >= b.from && t < b.to - 0.4 ? b.focus(t) : null;
      if (!f) return;
      this.v.set(f[0] + i * GAP, f[1], f[2]).project(this.camera);
      spot = { x: clamp((this.v.x + 1) / 2), y: clamp((1 - this.v.y) / 2) };
    });
    this.renderer.render(this.scene, this.camera);
    return spot;
  }

  dispose() {
    this.kit.dispose();
    this.key.dispose();
    this.renderer.dispose();
  }
}
const CLAYPOT = [C.teal, C.rust, C.cream, C.plum];
