/**
 * Runs one place behind the page on a single fixed canvas. Rules in docs/SCENES.md:
 * slow drift, still while the learner reads, stopped when covered, idle or hidden,
 * and one composed still picture when motion is off.
 */
import { onScene, type SceneEvent } from '@/scene/bus';
import { Gpu, Kit, type Values } from './gpu';
import type { Layer, Place, PlaceFactory } from './place';
import { WORLDS, type WorldId } from './worlds';

const IDLE_S = 90;
const STILL_T = 20;
const KEEP = 3;
interface Made {
  place: Place;
  kit: Kit;
}

export class PlaceEngine {
  private gpu: Gpu;
  private made = new Map<WorldId, Made>();
  private id: WorldId | null = null;
  private cur: Made | null = null;
  private t = 0;
  private fade = 0;
  private speed = 1;
  private learned = 0;
  private goal = 0;
  private focus = false;
  private motion = true;
  private last = 0;
  private raf = 0;
  private idleAt = 0;
  private slow = 0;
  private dpr: number;
  private lost = false;
  private unproject: { inv: (x: number, y: number) => [number, number] | null } | null = null;
  private off: (() => void)[] = [];

  constructor(private canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 unavailable');
    this.gpu = new Gpu(gl);
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    this.readMotion();
    const on = (t: EventTarget, type: string, f: (e: Event) => void) => {
      t.addEventListener(type, f, { passive: type !== 'webglcontextlost' });
      this.off.push(() => t.removeEventListener(type, f));
    };
    for (const type of ['resize', 'scroll', 'pointerdown', 'keydown']) on(window, type, () => this.wake());
    on(document, 'visibilitychange', () => this.wake());
    on(canvas, 'webglcontextlost', (e) => {
      e.preventDefault();
      cancelAnimationFrame(this.raf);
      this.raf = 0;
      this.lost = true;
    });
    on(canvas, 'webglcontextrestored', () => {
      this.gpu = new Gpu(gl);
      this.made.clear();
      this.cur = null;
      this.lost = false;
      this.wake();
    });
    const mo = new MutationObserver(() => {
      this.readMotion();
      this.wake();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] });
    this.off.push(() => mo.disconnect(), onScene((e) => this.onEvent(e)));
  }

  destroy(): void {
    cancelAnimationFrame(this.raf);
    this.off.forEach((f) => f());
    this.made.forEach((m) => m.kit.free());
    this.made.clear();
  }

  show(id: WorldId | null): void {
    if (id !== this.id) {
      this.cur = null;
      this.fade = 0;
      this.t = 0;
      this.learned = 0;
      this.speed = 1;
    }
    this.id = id;
    this.wake();
  }
  /** Share of this subject learned, 0..1. */
  setLearned(p: number): void {
    this.goal = p;
    this.wake();
  }

  private readMotion(): void {
    this.motion = document.documentElement.dataset.motion !== 'off';
  }
  private onEvent(e: SceneEvent): void {
    if (e.type === 'focus') this.focus = e.on;
    if (this.motion) this.cur?.place.event?.(e, (x, y) => this.unproject?.inv(x, y) ?? null);
    this.wake();
  }
  private wake(): void {
    this.idleAt = performance.now() + IDLE_S * 1000;
    if (this.raf || document.hidden || this.lost || !this.id) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.tick);
  }

  private make(id: WorldId): Made {
    const have = this.made.get(id);
    this.made.delete(id);
    const kit = have?.kit ?? new Kit(this.gpu);
    const m = have ?? { kit, place: (WORLDS[id] as PlaceFactory)(kit) };
    this.made.set(id, m);
    // Going back and forth between a few pages should be instant; older places are let go.
    for (const [k, old] of this.made) {
      if (this.made.size <= KEEP) break;
      old.kit.free();
      this.made.delete(k);
    }
    return m;
  }

  /** The page's sheet slides over the place; once covered there is nothing to draw. */
  private covered(): boolean {
    const top = document.querySelector('.page-sheet')?.getBoundingClientRect().top;
    return top !== undefined && top < 60;
  }

  private tick = (now: number): void => {
    this.raf = 0;
    const id = this.id;
    if (!id || document.hidden || this.lost) return;
    if (!this.cur) {
      this.cur = this.make(id);
      now = performance.now();
      this.last = now;
    }
    const busy = this.cur.place.busy?.() ?? false;
    // Half the frames are enough while the learner reads or answers.
    if (this.focus && !busy && now - this.last < 30) {
      this.raf = requestAnimationFrame(this.tick);
      return;
    }
    const raw = Math.max(0, (now - this.last) / 1000), dt = Math.min(0.05, raw);
    this.last = now;
    if (raw < 0.4) {
      this.slow = raw > (this.focus ? 0.055 : 0.03) ? this.slow + 1 : Math.max(0, this.slow - 0.5);
      if (this.slow > 25 && this.dpr > 0.8) {
        this.dpr = Math.max(0.8, this.dpr - 0.25);
        this.slow = 0;
      }
    }
    const calm = !this.motion;
    if (calm) {
      this.t = STILL_T;
      this.fade = 1;
      this.learned = this.goal;
    } else {
      this.speed += ((this.focus ? 0.25 : 1) - this.speed) * (1 - Math.exp(-dt * 2));
      this.t += dt * this.speed;
      this.fade = Math.min(1, this.fade + dt / 1.4);
      this.learned = this.goal + (this.learned - this.goal) * Math.exp(-dt * 1.8);
    }
    this.paint(dt);
    if (!calm && !this.covered() && (busy || now < this.idleAt)) this.raf = requestAnimationFrame(this.tick);
  };

  /** Draws one exact moment. Used by the loop and by the preview page's checks. */
  at(t: number, learned: number): void {
    if (!this.id) return;
    this.cur ??= this.make(this.id);
    this.t = t;
    this.fade = 1;
    this.learned = this.goal = learned;
    this.paint(0);
  }

  private paint(dt: number): void {
    const { canvas, gpu, t } = this, { place } = this.cur!, gl = gpu.gl;
    const cw = canvas.clientWidth, ch = canvas.clientHeight;
    if (!cw || !ch) return;
    const w = Math.round(cw * this.dpr), h = Math.round(ch * this.dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const c = place.shot(t, cw > ch), e = c.eye, f = 1 / Math.tan(c.fov / 2), asp = w / h, near = 0.3, far = 420;
    const cy = Math.cos(c.yaw), sn = Math.sin(c.yaw), cp = Math.cos(c.pitch), sp = Math.sin(c.pitch);
    const r = [cy, 0, sn] as const, u = [-sn * sp, cp, cy * sp] as const, b = [-sn * cp, -sp, cy * cp] as const;
    const dot = (a: readonly [number, number, number]) => a[0] * e[0] + a[1] * e[1] + a[2] * e[2];
    const view = [r[0], u[0], b[0], 0, r[1], u[1], b[1], 0, r[2], u[2], b[2], 0, -dot(r), -dot(u), -dot(b), 1];
    // Shifting the lens puts the horizon where the page wants it without tilting the mountains.
    const shift = 1 - (2 * c.horizon * window.innerHeight) / ch + f * Math.tan(c.pitch);
    const proj = [f / asp, 0, 0, 0, 0, f, 0, 0, 0, -shift, -(far + near) / (far - near), -1, 0, 0, (-2 * far * near) / (far - near), 0];
    const vp = new Float32Array(16);
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        let s = 0;
        for (let k = 0; k < 4; k++) s += proj[k * 4 + j]! * view[i * 4 + k]!;
        vp[i * 4 + j] = s;
      }
    this.unproject = {
      inv: (x, y) => {
        const px = (((x / cw) * 2 - 1) * asp) / f, py = (1 - (y / ch) * 2 - shift) / f;
        const d = [0, 1, 2].map((i) => r[i]! * px + u[i]! * py - b[i]!), k = d[1]! < -0.02 ? -e[1] / d[1]! : 60;
        return [e[0] + d[0]! * k, e[2] + d[2]! * k];
      },
    };
    const L = place.light, px = this.dpr * Math.min(1.35, 0.8 + cw / 2400);
    const g: Values = {
      ...gpu.bind(),
      uT: t, uFade: this.fade, uLearn: this.learned, uEye: e, uVP: vp,
      uSun: L.sun, uSunC: L.sunC, uZen: L.zenith, uMid: L.middle, uHor: L.horizon, uAir: L.air,
      uLens: [asp / f, 1 / f, 0, shift], uCam: new Float32Array([...r, ...u, ...b]), uClip: -50, uBurst: [0, 0, 0, -1],
      ...place.vals?.(t, this.learned, dt),
    };
    const run = (l: Layer, vals: Values) => {
      gpu.use(l.prog, l.vals ? { ...vals, ...l.vals } : vals);
      l.mesh.draw();
    };
    const pass = (vals: Values, mirror: boolean) => {
      gl.disable(gl.BLEND);
      const seen = (l: Layer) => !(mirror && l.unmirrored);
      place.solid.filter(seen).forEach((l) => run(l, vals));
      if (!mirror && place.water) {
        gpu.bindMirror();
        run(place.water, vals);
      }
      if (!mirror && place.sheer) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        run(place.sheer, vals);
        gl.disable(gl.BLEND);
      }
      gl.depthMask(false);
      run(place.sky, vals);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      place.glow?.filter(seen).forEach((l) => run(l, vals));
      gl.disable(gl.BLEND);
      gl.depthMask(true);
    };
    if (place.water) {
      const mw = w >> 1, mh = h >> 1;
      gpu.target('mirror', mw, mh);
      pass({ ...g, uFlip: -1, uRes: [mw, mh], uPx: px * 0.6, uClip: 0 }, true);
    }
    gpu.target('screen', w, h);
    pass({ ...g, uFlip: 1, uRes: [w, h], uPx: px }, false);
  }
}
