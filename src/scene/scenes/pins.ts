/** Quiz: a bed of pins in a slow swell. A tapped answer presses into it and sends out one ring. */
import { polygon, solid } from '../geometry';
import { approach, axisAngle, mixRGB, smooth, toFloor, type Camera, type SceneFactory } from '../kit';

const UP = axisAngle(1, 0, 0, -Math.PI / 2);
interface Ring {
  x: number;
  z: number;
  age: number;
  kind: 'tap' | 'right' | 'wrong';
}
/** Length of each response in seconds. Kept short: the explanation matters more. */
const LIFE = { tap: 1.1, right: 1.5, wrong: 0.8 } as const;

export const pins: SceneFactory = (r) => {
  const MAX = 1500;
  const pin = solid(polygon(8, 0.42), [[0.2, 0.5], [0.07, 0.47], [0, 0.38], [0, -0.5]]);
  const bed = r.batch(pin, MAX);
  let rings: Ring[] = [];
  let open = false, wide = 0;
  let cam: Camera | null = null;
  return {
    event(e) {
      if (e.type === 'question') open = e.open;
      if ((e.type === 'tap' || e.type === 'reveal') && cam) {
        const [x, z] = toFloor(cam, e.x, e.y);
        rings = [...rings.slice(-2), { x, z, age: 0, kind: e.type === 'tap' ? 'tap' : e.correct ? 'right' : 'wrong' }];
      }
    },
    busy: () => rings.length > 0 || Math.abs(wide - (open ? 1 : 0)) > 0.01,
    shot({ t, dt, enter, frame }) {
      wide = approach(wide, open ? 1 : 0, 4, dt);
      rings = rings.filter((g) => (g.age += dt) < LIFE[g.kind]);
      // The bed fills the whole screen; only the quiet/bright mask follows the slot.
      cam = { cx: frame.w / 2, cy: frame.h * 0.5, px: frame.w < 700 ? 27 : 38, dist: 46, pitch: 0.82, yaw: 0.32, fog: [60, 90] };
      const [gx, gz] = toFloor(cam, frame.cx, frame.cy);
      return {
        camera: cam,
        point: { pos: [gx + Math.sin(t * 0.21) * 2.4, 2.1, gz + Math.cos(t * 0.17) * 1.2], power: 1.15 * enter * (1 - wide * 0.75), fall: 0.16 },
        glow: { radius: 1, power: 0 },
        floor: 0.03 + wide * 0.62,
      };
    },
    draw({ t, enter, frame, pal }) {
      bed.reset();
      const c = cam!;
      const pts = [toFloor(c, 0, 0), toFloor(c, frame.w, 0), toFloor(c, 0, frame.h), toFloor(c, frame.w, frame.h)];
      const x0 = Math.floor(Math.min(...pts.map((p) => p[0]))) - 1, x1 = Math.ceil(Math.max(...pts.map((p) => p[0]))) + 1;
      const z0 = Math.floor(Math.min(...pts.map((p) => p[1])) / 0.87) - 1, z1 = Math.ceil(Math.max(...pts.map((p) => p[1])) / 0.87) + 2;
      const cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), sp = Math.sin(c.pitch);
      const hw = frame.w / 2 / c.px + 1, hh = frame.h / 2 / c.px + 1.5;
      for (let j = z0; j <= z1; j++)
        for (let i = x0; i <= x1; i++) {
          const x = i + (j & 1 ? 0.5 : 0), z = j * 0.87;
          // Skip pins that are off screen (the camera is far away, so this is nearly orthographic).
          if (Math.abs(x * cy + z * sy) > hw * 1.12 || Math.abs((z * cy - x * sy) * sp) > hh * 1.12) continue;
          let h = Math.sin(x * 0.42 + t * 0.5) * 0.26 + Math.sin(z * 0.55 - t * 0.37 + x * 0.16) * 0.24;
          h *= 1 - wide * 0.45;
          let emit = 0, tone = 0;
          for (const g of rings) {
            const d = Math.hypot(x - g.x, z - g.z), life = g.age / LIFE[g.kind];
            const front = g.age * (g.kind === 'wrong' ? 9 : 17), q = (d - front) / 1.5;
            const crest = Math.exp(-q * q) * (1 - smooth(life));
            const press = Math.exp(-d * d * 0.22) * Math.sin(Math.min(1, life * 1.4) * Math.PI);
            if (g.kind === 'wrong') h -= crest * 0.6 + press * 0.9;
            else h += crest * (g.kind === 'right' ? 1.5 : 1.0) - press * 0.8;
            if (g.kind === 'right') emit = Math.max(emit, crest * 0.85);
            if (g.kind === 'tap') tone = Math.max(tone, crest * 0.55);
          }
          const rise = smooth(enter * 1.6 - Math.min(0.6, Math.hypot(x, z) * 0.025));
          bed.put(x, h * rise - 0.8, z, 1, 1, 2.2, UP, mixRGB(mixRGB(pal.deep, pal.body, 0.08 + Math.max(0, h) * 0.5), pal.body, tone), emit, 0.45);
        }
      r.draw(bed);
    },
  };
};
