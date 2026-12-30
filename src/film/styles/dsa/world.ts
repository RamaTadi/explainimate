import * as THREE from 'three';
import { C, clamp, lerp, posterOn, rnd, seg, smooth } from './ease';
import { col, Kit, Shared } from './kit';
import { GAP, type Ctx, type Live, type SegmentScene, type Shot } from './segment';

const FOV = 30;
/** Stops with scenery. Each segment starts at one of the first four, so neighbours look different. */
const STOPS = 12;
interface Slot { scene: SegmentScene; ctx: Ctx; live: Live; broken?: boolean }

/** Owns the renderer and the tabletop for the whole film. Segments are built into it and dropped again; `render(i, t)` draws the exact frame for time t of segment i. */
export class World {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, 16 / 9, 4, 220);
  private shared = new Shared();
  private kit = new Kit(this.shared);
  private decor = new THREE.Group();
  private slots = new Map<number, Slot>();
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

    this.scene.add(this.decor);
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
    for (let i = 0; i < STOPS; i++) {
      const m = new THREE.Mesh(this.kit.geo('rake', () => new THREE.PlaneGeometry(52, 34)), rakeMat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(i * GAP, 0.02, 0);
      m.renderOrder = 1;
      this.decor.add(m);
    }
  }

  /** Clay hills, arches, pots and cacti far enough back to frame the action without joining it. */
  private props() {
    const k = this.kit, HILLS = 76;
    const hills = k.mob(k.geo('hill', () => new THREE.SphereGeometry(1, 40, 24)), HILLS, false);
    hills.m.castShadow = false;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion();
    for (let i = 0; i < HILLS; i++) {
      const back = i % 2;
      const x = -46 + i * 9.6 + rnd(i) * 5, r = 9 + rnd(i + 40) * 8;
      m.compose(new THREE.Vector3(x, -1, back ? -52 - rnd(i + 9) * 8 : -36 - rnd(i + 9) * 5), q, new THREE.Vector3(r, (back ? 10 : 5) + rnd(i + 60) * 5, r * 0.6));
      hills.m.setMatrixAt(i, m);
      hills.m.setColorAt(i, new THREE.Color([C.rust, C.sage, C.blush, C.ochre, C.teal][i % 5]!).lerp(col(C.sand), 0.42));
    }
    this.decor.add(hills.m);

    const pot = (x: number, z: number, s: number, c: string) => {
      const p = k.lathe('pot', [[0, 0], [1, 0.05], [1.55, 1.1], [1.3, 2.2], [0.75, 2.8], [0.95, 3.2], [0.8, 3.15], [0.6, 2.7]], c);
      p.position.set(x, 0, z); p.scale.setScalar(s); this.decor.add(p);
    };
    const cactus = (x: number, z: number, s: number) => {
      const g = new THREE.Group();
      const cap = (r: number, l: number) => k.mesh(k.geo(`cap${r}|${l}`, () => new THREE.CapsuleGeometry(r, l, 8, 18)), C.sage);
      const a = cap(0.75, 3); a.position.y = 2;
      const b = cap(0.42, 1.1); b.position.set(1.3, 2.6, 0);
      const c = cap(0.42, 0.7); c.position.set(-1.2, 2, 0);
      const f = k.ball(0.35, C.rust); f.position.set(0.1, 4.35, 0.1);
      g.add(a, b, c, f); g.position.set(x, 0, z); g.scale.setScalar(s); this.decor.add(g);
    };
    const arch = (x: number, z: number, s: number, c: string) => {
      const a = k.mesh(k.geo('arch', () => new THREE.TorusGeometry(3, 0.9, 14, 36, Math.PI)), c);
      a.position.set(x, 0, z); a.scale.setScalar(s); a.rotation.y = 0.2; this.decor.add(a);
    };
    for (let i = 0; i < STOPS; i++) {
      const X = i * GAP;
      pot(X - 15 - rnd(i) * 2, -13, 1.1 + rnd(i + 2) * 0.5, CLAYPOT[i % 4]!);
      cactus(X + 17 + rnd(i + 5) * 2, -15, 1 + rnd(i + 6) * 0.4);
      arch(X + (i % 2 ? 9 : -6), -22, 1.3 + rnd(i + 8) * 0.5, CLAYPOT[(i + 2) % 4]!);
      const st = k.ball(1.2, C.stone); st.position.set(X + 13.5, 0.3, -11.5); st.scale.set(1.2, 0.7, 1); this.decor.add(st);
    }
  }

  resize(w: number, h: number) {
    this.w = w; this.h = h;
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.shared.setSmall(w < 620);
    this.slots.forEach((s) => s.ctx.kit.refit());
  }

  /** Builds a segment's 3D once. It stays hidden until render() asks for it. */
  build(i: number, scene: SegmentScene) {
    if (this.slots.has(i)) return;
    const ctx: Ctx = { kit: new Kit(this.shared), root: new THREE.Group() };
    try {
      const live = scene.build(ctx);
      this.scene.add(ctx.root);
      this.renderer.compile(this.scene, this.camera);
      ctx.kit.warm(this.renderer);
      ctx.root.visible = false;
      this.slots.set(i, { scene, ctx, live });
    } catch (e) {
      ctx.kit.dispose();
      throw e;
    }
  }

  /** Frees every segment that is not in the list. */
  keep(list: number[]) {
    for (const [i, s] of this.slots) {
      if (list.includes(i)) continue;
      this.scene.remove(s.ctx.root);
      s.ctx.kit.dispose();
      this.slots.delete(i);
    }
  }

  /** The segments that are built, as a fresh map. */
  ready(): ReadonlyMap<number, SegmentScene> { return new Map([...this.slots].map(([i, s]) => [i, s.scene])); }

  private aim(SHOTS: Shot[], t: number, still: boolean, poster: number) {
    let i = 0;
    while (i < SHOTS.length - 2 && SHOTS[i + 1]![0] <= t) i++;
    const a = SHOTS[i]!, b = SHOTS[i + 1] ?? a;
    const p = a === b ? 1 : smooth(seg(t, a[0], b[0]));
    const moving = a[1] !== b[1] ? Math.sin(Math.PI * p) : 0;
    const sway = still ? 0 : 1;
    const small = this.w < 620;
    this.look.set(lerp(a[2] + a[1] * GAP, b[2] + b[1] * GAP, p), lerp(a[3], b[3], p), lerp(a[4], b[4], p));
    const az = THREE.MathUtils.degToRad(lerp(a[5], b[5], p) + sway * Math.sin(t * 0.35) * 1.4);
    const el = THREE.MathUtils.degToRad(lerp(a[6], b[6], p) + moving * 7 + sway * Math.sin(t * 0.27 + 1) * 0.7);
    const d = (lerp(a[7], b[7], p) + moving * 8) * (small ? lerp(a[8] ?? 0.94, b[8] ?? 0.94, p) : 1);
    this.camera.position.set(
      this.look.x + d * Math.cos(el) * Math.sin(az),
      this.look.y + d * Math.sin(el),
      this.look.z + d * Math.cos(el) * Math.cos(az),
    );
    this.camera.lookAt(this.look);
    // slide the picture beside the monitor (wide) or above the code strip (phone)
    const dx = small ? -0.25 * poster : -0.19, dy = small ? 0.065 : 0;
    this.camera.setViewOffset(this.w, this.h, dx * this.w, dy * this.h, this.w, this.h);
    this.camera.updateMatrixWorld();
    this.sun.position.set(this.look.x + 14 - Math.sin(az) * 60, 13, -78);
  }

  /** Draws the frame and returns where the running line's target sits on screen (0..1), if there is one. */
  render(i: number, t: number, still: boolean): { x: number; y: number } | null {
    const slot = this.slots.get(i);
    if (!slot) return null;
    this.slots.forEach((s) => { s.ctx.root.visible = s === slot; });
    this.decor.position.x = -(i % 4) * GAP;
    this.aim(slot.scene.shots, t, still, posterOn(t, slot.scene.program.length > 0));
    this.key.target.position.set(this.look.x, 0, this.look.z);
    this.key.position.set(this.look.x - 18, 30, this.look.z + 18);
    let f = null;
    try {
      slot.live.render(slot.ctx, t);
      f = slot.live.focus?.(t) ?? null;
    } catch (e) {
      // one faulty segment must not take the player down; report it once
      if (!slot.broken) console.error(`Segment ${i + 1} failed to draw at ${t.toFixed(2)} s`, e);
      slot.broken = true;
    }
    this.renderer.render(this.scene, this.camera);
    if (!f) return null;
    this.v.set(f[0], f[1], f[2]).project(this.camera);
    return { x: clamp((this.v.x + 1) / 2), y: clamp((1 - this.v.y) / 2) };
  }

  dispose() {
    this.keep([]);
    this.kit.dispose();
    this.shared.dispose();
    this.key.dispose();
    this.renderer.dispose();
  }
}
const CLAYPOT = [C.teal, C.rust, C.cream, C.plum];
