/**
 * Runs the landscape behind each page's header.
 *
 * Rules agreed for this app (see docs/SCENES.md):
 *  - loud on arrival, quiet at work: motion slows after 8 s and stops while the
 *    learner reads or answers (`focus`), on lesson pages, and when idle or hidden;
 *  - full strength only inside the page's `.scene-slot`, faint behind text;
 *  - colours come from the design tokens, for both themes;
 *  - motion off means one composed still picture.
 */
import { onScene, type SceneEvent } from './bus';
import { Renderer, type RGB } from './gl';
import { STILL_T, approach, matrices, project, smooth, type Frame, type Palette, type Scene, type SceneFactory } from './kit';
import { LIGHT, SCENES, type SceneId } from './scenes';

export type { SceneId };

export interface View {
  id: SceneId;
  /** A dim picture that never moves. */
  still: boolean;
}

const ENTER_S = 2.2;
const SETTLE_S = 8;
const IDLE_S = 60;

const linear = (v: number) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
function token(name: string): RGB {
  const hex = getComputedStyle(document.documentElement).getPropertyValue(name).trim().replace('#', '');
  const full = hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex;
  const n = parseInt(full, 16);
  return [linear(((n >> 16) & 255) / 255), linear(((n >> 8) & 255) / 255), linear((n & 255) / 255)];
}
const scale = (c: RGB, k: number): RGB => [c[0] * k, c[1] * k, c[2] * k];

export class SceneEngine {
  private r: Renderer | null = null;
  private scene: Scene | null = null;
  private view: View | null = null;
  private pending: View | null = null;
  private pal!: Palette;
  private frame: Frame = { w: 1, h: 1, cx: 0, cy: 0, hw: 1, hh: 1 };
  private raf = 0;
  private last = 0;
  private clock = 0;
  private age = 0;
  private speed = 1;
  private vis = 0;
  private strength = 1;
  private focus = false;
  private motion: boolean;
  private idleAt = 0;
  private losses = 0;
  private dpr: number;
  private slow = 0;
  private off: (() => void)[] = [];

  constructor(private canvas: HTMLCanvasElement) {
    this.motion = document.documentElement.dataset.motion !== 'off';
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.readTheme();
    if (!this.init()) throw new Error('WebGL2 unavailable');
    const on = (t: EventTarget, type: string, f: (e: Event) => void) => {
      t.addEventListener(type, f, { passive: type !== 'webglcontextlost' });
      this.off.push(() => t.removeEventListener(type, f));
    };
    on(window, 'resize', () => {
      // iOS fires resize when the address bar slides; only a real change matters.
      if (this.canvas.clientWidth !== this.frame.w || this.canvas.clientHeight !== this.frame.h) this.measure();
      this.wake();
    });
    on(window, 'scroll', () => this.wake());
    on(window, 'pointerdown', () => this.wake());
    on(document, 'visibilitychange', () => this.wake());
    on(canvas, 'webglcontextlost', (e) => {
      e.preventDefault();
      cancelAnimationFrame(this.raf);
      this.raf = 0;
      this.r = this.scene = null;
      if (++this.losses > 1) canvas.style.visibility = 'hidden';
    });
    on(canvas, 'webglcontextrestored', () => {
      if (this.losses > 1 || !this.init()) return;
      if (this.view) this.scene = (SCENES[this.view.id] as SceneFactory)(this.r!);
      this.wake();
    });
    const mo = new MutationObserver(() => {
      this.readTheme();
      this.motion = document.documentElement.dataset.motion !== 'off';
      this.wake();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-motion'] });
    // Text loads and stats fill in after navigation, which can move the slot.
    const ro = new ResizeObserver(() => { this.measure(); this.wake(); });
    ro.observe(document.getElementById('main') ?? document.body);
    this.off.push(() => mo.disconnect(), () => ro.disconnect(), onScene((e) => this.onEvent(e)));
  }

  private init(): boolean {
    const gl = this.canvas.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'low-power' });
    if (!gl) return false;
    this.r = new Renderer(gl);
    return true;
  }

  destroy(): void {
    cancelAnimationFrame(this.raf);
    this.off.forEach((f) => f());
    this.r?.freeBatches();
  }

  show(v: View): void {
    if (this.view?.id === v.id) {
      this.view = v;
      this.pending = null;
    } else this.pending = v;
    this.wake();
  }

  private onEvent(e: SceneEvent): void {
    if (e.type === 'focus') this.focus = e.on;
    this.scene?.event?.(e, this.frame);
    this.wake();
  }

  private readTheme(): void {
    const light = document.documentElement.dataset.theme === 'light';
    const canvas = token('--c-canvas'), accent = token((this.view && LIGHT[this.view.id]) || '--c-accent');
    // The land takes on a little of its light's colour, so no subject is plain grey. Today's light does that by itself.
    const top = Math.max(...accent), k = this.view?.id === 'today' ? 0 : light ? 0.12 : 0.24;
    const warm = (c: RGB): RGB => [c[0] * (1 - k + (k * accent[0]) / top), c[1] * (1 - k + (k * accent[1]) / top), c[2] * (1 - k + (k * accent[2]) / top)];
    this.pal = {
      light,
      canvas,
      body: warm(light ? scale(token('--c-surface'), k ? 0.95 : 0.86) : scale(token('--c-ink-3'), 1.15)),
      deep: warm(light ? scale(token('--c-line-strong'), k ? 1.05 : 0.95) : token('--c-line-strong')),
      accent,
      shadow: light ? warm(token('--c-ink-3')) : scale(canvas, 0.3),
    };
  }

  /** Slot position on the unscrolled page. Read only on layout changes, never per frame. */
  private measure(): void {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    const slot = document.querySelector('[data-scene-slot]')?.getBoundingClientRect();
    const f: Frame = slot && slot.width
      ? { w, h, cx: slot.left + slot.width / 2, cy: slot.top + window.scrollY + slot.height / 2, hw: slot.width / 2, hh: slot.height / 2 }
      : { w, h, cx: w * 0.78, cy: 170, hw: Math.min(230, w * 0.3), hh: 100 };
    this.frame = f;
    const bw = Math.round(w * this.dpr), bh = Math.round(h * this.dpr);
    if (this.canvas.width !== bw || this.canvas.height !== bh) {
      this.canvas.width = bw;
      this.canvas.height = bh;
    }
  }

  private wake(): void {
    this.idleAt = performance.now() + IDLE_S * 1000;
    if (!this.raf && !document.hidden) {
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.tick);
    }
  }

  private swap(): void {
    if (!this.pending || !this.r) return;
    this.view = this.pending;
    this.pending = null;
    this.readTheme();
    this.r.freeBatches();
    this.scene = (SCENES[this.view.id] as SceneFactory)(this.r);
    this.clock = this.age = 0;
    this.speed = 1;
    // Replay remembered state (progress, open question, chosen domain) into the new scene.
    onScene((e) => this.scene!.event?.(e, this.frame))();
    this.measure();
  }

  private tick = (now: number): void => {
    this.raf = 0;
    if (document.hidden || !this.r) return;
    const busy = this.scene?.busy?.() ?? false;
    const arriving = this.age < ENTER_S || !!this.pending || this.vis < 1;
    // 30 frames a second is plenty for slow drift; responses and arrival get every frame.
    if (!busy && !arriving && now - this.last < 30) {
      this.raf = requestAnimationFrame(this.tick);
      return;
    }
    // The first timestamp can predate wake(), so never step backwards.
    const raw = Math.max(0, (now - this.last) / 1000), dt = Math.min(0.05, raw);
    this.last = now;
    this.adapt(raw, busy || arriving);

    if (this.pending) {
      this.vis = this.scene ? Math.max(0, this.vis - dt / 0.2) : 0;
      if (this.vis === 0) this.swap();
    } else this.vis = Math.min(1, this.vis + dt / 0.4);

    if (this.scene && this.view) {
      this.age += dt;
      const calm = !this.motion || this.view.still;
      const target = this.focus && this.age > ENTER_S ? 0 : this.age > SETTLE_S ? 0.4 : 1;
      this.speed = approach(this.speed, calm ? 0 : target, 4, dt);
      this.clock += calm ? 0 : dt * this.speed;
      const scrolled = Math.min(1, window.scrollY / 260);
      const goal = (this.view.still ? 0.7 : 1) * (1 - (this.view.id === 'today' ? 0.65 : 1) * scrolled);
      this.strength = calm && this.age < 0.1 ? goal : approach(this.strength, goal, 8, dt);
      this.paint(calm, this.motion ? dt : 10);

      const moving = !calm && this.speed > 0.01 && now < this.idleAt && window.scrollY < 700;
      if (moving || arriving || (this.scene.busy?.() ?? false) || Math.abs(this.strength - goal) > 0.005) this.raf = requestAnimationFrame(this.tick);
    } else if (this.pending) this.raf = requestAnimationFrame(this.tick);
  };

  private paint(calm: boolean, dt: number): void {
    const r = this.r!, { pal, frame: f } = this;
    const info = { t: calm ? STILL_T : this.clock, dt, enter: calm ? 1 : smooth(this.age / ENTER_S), frame: f, pal };
    const shot = this.scene!.shot(info);
    const m = matrices(shot.camera, f.w, f.h);
    const d = this.canvas.width / f.w;
    const pt = shot.point, [gx, gy] = pt ? project(shot.camera, pt.pos) : [f.cx, f.cy];
    r.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    const L = pal.light;
    r.begin({
      uView: m.view, uProj: m.proj, uEye: m.eye,
      uCanvas: pal.canvas, uAccent: pal.accent,
      uRes: [this.canvas.width, this.canvas.height],
      uSlot: [f.cx * d, f.cy * d, f.hw * 1.18 * d, f.hh * 1.18 * d],
      uMask: [shot.floor ?? 0.1, 1, this.vis * (shot.floor && shot.floor > 0.5 ? Math.max(this.strength, 0.75 * this.vis) : this.strength)],
      uKeyDir: [0.42, 0.7, 0.578],
      uKey: L ? [0.8, 0.78, 0.74] : [1.5, 1.42, 1.3],
      uSky: L ? [0.42, 0.44, 0.48] : [0.26, 0.28, 0.33],
      uGround: L ? [0.24, 0.225, 0.2] : [0.05, 0.047, 0.045],
      uRim: L ? 0.15 : 0.8,
      uPtPos: pt?.pos ?? [0, 0, 0],
      uPt: pt ? scale(pal.accent, pt.power * (L ? 0.75 : 1)) : [0, 0, 0],
      uPtFall: pt?.fall ?? 1,
      uFog: shot.camera.fog,
      uGlow: [gx * d, gy * d, (shot.glow?.radius ?? 1) * d, (shot.glow?.power ?? 0) * (L ? 0.9 : 1)],
    });
    this.scene!.draw(info);
  }

  /** Slow phones get fewer pixels. Quality only ever goes down within a visit. */
  private adapt(raw: number, fullRate: boolean): void {
    if (raw > 0.5) return;
    this.slow = raw > (fullRate ? 0.03 : 0.055) ? this.slow + 1 : Math.max(0, this.slow - 0.5);
    if (this.slow > 20 && this.dpr > 0.75) {
      this.dpr = Math.max(0.75, this.dpr - 0.25);
      this.slow = 0;
      this.measure();
    }
  }
}
