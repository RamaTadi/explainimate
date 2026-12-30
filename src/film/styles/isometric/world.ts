import * as THREE from 'three';
import { buildBeats, type Beat } from './beats';
import { C, clamp, Kit, lerp, rnd, seg, smooth } from './kit';

/** Distance between two stops on the tabletop. */
const GAP = 40;
const FOV = 26;

/** Camera script: time, stop, look-at (local to the stop), azimuth and elevation in degrees, distance. */
type Shot = [t: number, stop: number, x: number, y: number, z: number, az: number, el: number, dist: number];
const SHOTS: Shot[] = [
  [0, 0, -13.2, 4.4, 0, 14, 12, 27],
  [2.8, 0, -12.2, 4.4, 0, 12, 14, 28],
  [5, 0, 1, 3.4, 0, 10, 20, 44],
  [13.6, 0, 1.4, 3.1, 0, 20, 23, 41],
  [16.4, 1, -2, 2.4, 0, 28, 24, 32],
  [21, 1, 1.4, 2.6, 0, 18, 24, 32],
  [23, 1, -5.4, 4.2, 0, 8, 17, 28],
  [28.4, 1, -5, 4.2, 0, 14, 19, 28],
  [30.6, 1, 6.4, 3.8, 0, 12, 21, 36],
  [35, 1, 7, 3.8, 0, 18, 23, 36],
  [38.6, 1, 8.5, 1.6, -5, 26, 36, 48],
  [41.6, 2, 0, 3, 0.6, 22, 23, 34],
  [47, 2, 0, 4.7, 0.6, 10, 20, 36],
  [54.8, 2, 0, 4.7, 0.6, 18, 22, 36],
  [57.6, 2, 0, 4.7, 0, 20, 13, 36],
  [63.8, 2, 0, 4.7, 0, -12, 14, 34],
  [66.6, 3, 0.6, 3, 0, 10, 26, 36],
  [71, 3, 0.6, 3.6, 0, 12, 25, 34],
  [73.4, 3, 0.4, 4.2, 0, 12, 27, 36],
  [79, 3, 0.4, 4.2, 0, 17, 27, 36],
  [82, 3, 0, 3.6, 0, 14, 16, 34],
  [88.8, 3, 0, 3.6, 0, -8, 18, 34],
  [91.6, 4, 0, 2.3, 0, 6, 27, 37],
  [106, 4, 0, 2.6, 0, 14, 27, 37],
  [108, 4, -2.2, 2.6, 0, 8, 27, 42],
  [113.8, 4, -2.2, 2.6, 0, -2, 22, 41],
  [116.4, 5, -3.2, 3.6, 0, 16, 18, 31],
  [122.8, 5, -1.4, 3.6, 0, 8, 20, 32],
  [125.4, 5, 18, 2.9, 0, 10, 22, 37],
  [133.8, 5, 18, 2.9, 0, 20, 23, 36],
  [136.4, 6, 1.8, 4.1, 0, 10, 14, 38],
  [150.2, 6, 1.8, 4.1, 0, 15, 17, 38],
  [153.8, 6, 2, 3.6, -3, 20, 28, 47],
  [156.4, 7, 0, 4.7, 0, 10, 11, 35],
  [163.4, 7, 0, 4.7, 0, -8, 13, 35],
  [165.4, 7, 0.2, 0.8, 0, -6, 38, 41],
  [168.9, 7, 0.2, 0.8, 0, 6, 36, 41],
  [171.4, 8, 6.4, 4.4, 0, 14, 15, 36],
  [174.2, 8, 6.4, 4.4, 0, 12, 16, 36],
  [177, 8, 11.4, 4.3, 0, 12, 16, 45],
  [180, 8, 11.6, 4.3, 0, 16, 18, 45],
];

/** The conveyor stands well to the side of its stop, so it gets its own calm patch of floor. */
const QUEUE_X = 5 * GAP + 18;
const FX = 48, FZ = 38, TILE = 2;

/** Owns the renderer and the whole tabletop; `render(t)` draws the exact frame for time t. */
export class World {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, 16 / 9, 4, 170);
  private kit = new Kit();
  private beats: Beat[];
  private key = new THREE.DirectionalLight('#fff0dc', 2.75);
  private floor: THREE.InstancedMesh;
  private look = new THREE.Vector3();
  private m = new THREE.Matrix4();
  private c = new THREE.Color();

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.scene.background = new THREE.Color(C.bg);
    this.scene.fog = new THREE.Fog(C.bg, 46, 84);

    this.scene.add(new THREE.HemisphereLight('#dfe6ff', '#5b5568', 2.15));
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(2048, 2048);
    this.key.shadow.radius = 5;
    this.key.shadow.bias = -0.0006;
    this.key.shadow.normalBias = 0.04;
    Object.assign(this.key.shadow.camera, { left: -26, right: 26, top: 22, bottom: -22, near: 5, far: 80 });
    this.scene.add(this.key, this.key.target);

    this.floor = this.kit.instanced(this.kit.geo('tile', () => new THREE.BoxGeometry(1.93, 2, 1.93)), FX * FZ);
    this.floor.castShadow = false;
    this.scene.add(this.floor);
    const under = this.kit.mesh(this.kit.geo('under', () => new THREE.PlaneGeometry(700, 240)), '#1f222b');
    under.rotation.x = -Math.PI / 2;
    under.position.set(200, -0.35, 0);
    under.castShadow = false;
    this.scene.add(under);

    this.beats = buildBeats(this.kit);
    this.beats.forEach((b, i) => { b.g.position.x = i * GAP; this.scene.add(b.g); });
  }

  resize(w: number, h: number) {
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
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
    const d = lerp(a[7], b[7], p) + moving * 6;
    this.camera.position.set(
      this.look.x + d * Math.cos(el) * Math.sin(az),
      this.look.y + d * Math.sin(el),
      this.look.z + d * Math.cos(el) * Math.cos(az),
    );
    this.camera.lookAt(this.look);
  }

  private tiles(t: number, still: boolean) {
    const ox = Math.round(this.look.x / TILE) - FX / 2;
    const oz = -28;
    const time = still ? 0 : t;
    // how far this x is from the nearest stop: tiles only ripple away from the action
    for (let i = 0; i < FX; i++) for (let j = 0; j < FZ; j++) {
      const gx = ox + i, gz = oz + j;
      const x = gx * TILE, z = gz * TILE;
      const stop = clamp(Math.round((x - 4) / GAP), 0, 8) * GAP + 4;
      const near = Math.min(Math.abs(x - stop), Math.abs(x - QUEUE_X));
      const far = smooth(clamp((Math.hypot(near / 1.25, z + (z < 0 ? 5 : 0)) - 14) / 14));
      const n = rnd(gx * 31.7 + gz * 7.3);
      const y = -0.04 + far * (0.15 + n * 1.1 + 0.45 * Math.sin(time * 0.8 + gx * 0.35 + gz * 0.28)) * (z > 8 ? 0.25 : 1);
      this.m.makeTranslation(x, y - 1, z);
      const id = i * FZ + j;
      this.floor.setMatrixAt(id, this.m);
      this.floor.setColorAt(id, this.c.set(C.floor).multiplyScalar(0.9 + n * 0.2));
    }
    this.floor.instanceMatrix.needsUpdate = true;
    if (this.floor.instanceColor) this.floor.instanceColor.needsUpdate = true;
  }

  render(t: number, still: boolean) {
    this.aim(t, still);
    this.tiles(t, still);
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
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.kit.dispose();
    this.key.dispose();
    this.renderer.dispose();
  }
}
