import * as THREE from 'three';
import { buildBeats, type Beat } from './beats';
import { C, INK, Kit, lerp, seg, smooth } from './kit';

/** Distance between two stops on the paper. */
const GAP = 46;
const FOV = 26;
const HALF = Math.tan(THREE.MathUtils.degToRad(FOV / 2));

/** Camera script: time, stop, look-at (local to the stop), azimuth and elevation in degrees, then the width and height that must fit in the picture area. */
type Shot = [t: number, stop: number, x: number, y: number, z: number, az: number, el: number, w: number, h: number];
const SHOTS: Shot[] = [
  [0, 0, -4.8, 5, -4, 14, 12, 23.5, 12],
  [2.9, 0, -4, 5, -4, 10, 13, 23, 12],
  [4.3, 0, 0, 4.5, 0, 8, 19, 20, 13.8],
  [14, 0, 0, 4.4, 0, 16, 21, 20.5, 14],
  [15.2, 1, 5.2, 2.2, 0, 24, 24, 17, 9],
  [21.2, 1, 9.4, 2.4, 0, 14, 24, 17, 9],
  [22.8, 1, 3.6, 3.9, 0, 6, 16, 14.5, 11],
  [28.2, 1, 3.6, 3.9, 0, 12, 18, 14.5, 11],
  [30.2, 1, 11.2, 3.8, 0, 10, 20, 18.5, 11],
  [35, 1, 11.6, 3.8, 0, 16, 22, 18.5, 11],
  [38.4, 1, 12.5, 0.6, -6, 22, 38, 30, 14],
  [40.2, 2, 0, 3.2, 0, 20, 23, 16.5, 11],
  [46, 2, 0, 3.9, 0, 8, 20, 16, 11],
  [54.6, 2, 0, 3.9, 0, 18, 22, 16, 11],
  [57, 2, 0, 4.7, 0, 18, 12, 18, 12.5],
  [63.7, 2, 0, 4.7, 0, -12, 14, 18, 12.5],
  [65.2, 3, -3.6, 3, 1.4, 8, 24, 14, 10.5],
  [69.2, 3, -2.8, 3, 1.4, 10, 25, 15, 10.5],
  [71.6, 3, 0.4, 3.2, 0, 9, 27, 19.5, 11.5],
  [73.4, 3, 0.4, 3.4, 0, 10, 28, 20, 11.5],
  [80, 3, 0.4, 3.4, 0, 16, 28, 20, 11.5],
  [82, 3, 0, 3.4, 0, 12, 16, 21.5, 11.5],
  [88.7, 3, 0, 3.4, 0, -8, 18, 21.5, 11.5],
  [90.2, 4, 0, 2.2, 0, 4, 28, 20.5, 11],
  [106.2, 4, 0, 2.5, 0, 12, 27, 20.5, 11],
  [107.8, 4, -2.2, 2.4, 0, 6, 27, 24.5, 12],
  [113.7, 4, -2.2, 2.4, 0, -4, 23, 24.5, 12],
  [115.2, 5, 1.2, 3.4, 0, 14, 18, 15, 10],
  [122.9, 5, 1.2, 3.4, 0, 4, 20, 15, 10],
  [124.6, 5, 20, 2.9, 0, 8, 22, 19, 9.5],
  [133.7, 5, 20, 2.9, 0, 18, 23, 19, 9.5],
  [135.2, 6, 0.2, 4, 0, 8, 14, 20, 11.5],
  [149.8, 6, 0.2, 4, 0, 14, 17, 20, 11.5],
  [152.8, 6, 0.2, 3.4, -3, 18, 27, 25, 14],
  [153.7, 6, 0.2, 3.4, -3, 19, 27.5, 25, 14],
  [155.2, 7, 0, 4.9, 0, 8, 11, 18.5, 12.5],
  [163.6, 7, 0, 4.9, 0, -8, 13, 18.5, 12.5],
  [165.4, 7, 0.2, 0.8, 0, -6, 40, 23, 12],
  [168.8, 7, 0.2, 0.8, 0, 6, 38, 23, 12],
  [170.2, 8, 6.4, 4.2, 0, 14, 15, 18.5, 12],
  [174, 8, 6.4, 4.2, 0, 10, 16, 18.5, 12],
  [176, 8, 11, 4.3, 0, 10, 16, 33, 13],
  [180, 8, 11.2, 4.3, 0, 15, 18, 33, 13],
];

/** Where the picture lives inside the 1280 x 720 stage: its centre and usable size. */
export interface Frame { cx: number; cy: number; w: number; h: number; line: number }

/** Owns the renderer and the whole paper world; `render(t)` draws the exact frame for time t. */
export class World {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, 16 / 9, 4, 220);
  private kit = new Kit();
  private beats: Beat[];
  private key = new THREE.DirectionalLight('#ffffff', Math.PI);
  private look = new THREE.Vector3();
  private v = new THREE.Vector3();

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.scene.background = new THREE.Color('#fdf5e4');
    this.scene.fog = new THREE.Fog('#fdf5e4', 55, 105);

    this.key.castShadow = true;
    this.key.shadow.mapSize.set(2048, 2048);
    this.key.shadow.radius = 4;
    this.key.shadow.bias = -0.0006;
    this.key.shadow.normalBias = 0.05;
    Object.assign(this.key.shadow.camera, { left: -26, right: 26, top: 22, bottom: -22, near: 5, far: 80 });
    this.scene.add(this.key, this.key.target);

    const floor = new THREE.Mesh(this.kit.geo('floor', () => new THREE.PlaneGeometry(900, 400)), this.kit.paper());
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(200, 0, 0);
    floor.receiveShadow = true;
    this.scene.add(floor);

    this.beats = buildBeats(this.kit);
    this.beats.forEach((b, i) => { b.g.position.x = i * GAP; this.scene.add(b.g); });
  }

  resize(w: number, h: number) {
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.renderer.setSize(w, h, false);
  }

  private aim(t: number, still: boolean, f: Frame) {
    let i = 0;
    while (i < SHOTS.length - 2 && SHOTS[i + 1]![0] <= t) i++;
    const a = SHOTS[i]!, b = SHOTS[i + 1]!;
    const p = smooth(seg(t, a[0], b[0]));
    const moving = a[1] !== b[1] ? Math.sin(Math.PI * p) : 0;
    const sway = still ? 0 : 1;
    this.look.set(lerp(a[2] + a[1] * GAP, b[2] + b[1] * GAP, p), lerp(a[3], b[3], p), lerp(a[4], b[4], p));
    const az = THREE.MathUtils.degToRad(lerp(a[5], b[5], p) + sway * Math.sin(t * 0.35) * 1.2);
    const el = THREE.MathUtils.degToRad(lerp(a[6], b[6], p) + moving * 5 + sway * Math.sin(t * 0.27 + 1) * 0.6);
    const fit = Math.max(lerp(a[7], b[7], p) / f.w, lerp(a[8], b[8], p) / f.h);
    const d = (fit * 720) / (2 * HALF) + moving * 6;
    this.camera.position.set(
      this.look.x + d * Math.cos(el) * Math.sin(az),
      this.look.y + d * Math.sin(el),
      this.look.z + d * Math.cos(el) * Math.cos(az),
    );
    this.camera.lookAt(this.look);
    this.camera.setViewOffset(1280, 720, 640 - f.cx, 360 - f.cy, 1280, 720);
    this.camera.updateMatrixWorld();
    const fog = this.scene.fog as THREE.Fog;
    fog.near = d + 16; fog.far = d + 62;
  }

  /** Draws time t and returns where the running line of code is acting, in 1280 x 720 stage units. */
  render(t: number, still: boolean, f: Frame): [number, number] | null {
    INK.boil.value = still ? 0 : (Math.floor(t * 5) % 4) * 1.7;
    INK.line.value = (f.line * 2 * HALF) / 720;
    this.aim(t, still, f);
    this.key.target.position.set(this.look.x, 0, this.look.z);
    this.key.position.set(this.look.x - 14, 30, this.look.z + 20);
    let spot: [number, number] | null = null;
    this.beats.forEach((b, i) => {
      const sink = i === 8 ? 0 : seg(t, b.to - 0.7, b.to + 0.3);
      b.g.visible = t > b.from - 1.2 && sink < 1;
      if (!b.g.visible) return;
      b.g.position.y = -(sink ** 2) * 14;
      const at = b.update(t);
      if (!at || sink > 0) return;
      this.v.set(at[0] + b.g.position.x, at[1], at[2]).project(this.camera);
      spot = [(this.v.x * 0.5 + 0.5) * 1280, (0.5 - this.v.y * 0.5) * 720];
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
