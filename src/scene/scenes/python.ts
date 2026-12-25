/** Python: a river winding like a snake through rounded hills. What is learned lights it from the near end up. */
import { sphere, terrain } from '../geometry';
import { NOROT, approach, clamp01, faceTo, lerp, mixRGB, seeded, smooth, type SceneFactory } from '../kit';
import { bars, headerCamera, landTone } from '../land';

const Z_NEAR = 2.2, Z_FAR = -7.2, SEGS = 190, WATER = -0.42;
/** The snake: where the middle of the river is at depth z. */
const course = (z: number) => 1.75 + 1.05 * Math.sin(z * 1.45 + 0.5) + 0.12 * z;
const halfWidth = (z: number) => lerp(0.13, 0.42, clamp01((z - Z_FAR) / (Z_NEAR - Z_FAR)));

export const python: SceneFactory = (r) => {
  const rnd = seeded(11);
  const hills = Array.from({ length: 46 }, (_, i) => {
    const z = 0.8 - rnd() * 7.6, side = i % 2 ? 1 : -1;
    const x = course(z) + side * (0.95 + rnd() * 2.6);
    return { x, z, s: 0.38 + rnd() * 0.42, h: (0.25 + rnd() * 0.42) * (0.18 + 0.82 * smooth((x + 1.2) / 2.6)) * (1 - 0.55 * smooth((z + 2.5) / 2.8)) };
  });
  const height = (x: number, z: number) => {
    let top = 0;
    for (const o of hills) top += o.h * Math.exp(-((x - o.x) ** 2 + (z - o.z) ** 2) / (o.s * o.s));
    const bank = smooth((Math.abs(x - course(z)) - halfWidth(z) * 0.8) / 0.75);
    return WATER - 0.05 + 0.07 * bank + 0.62 * Math.tanh(top / 0.55) * bank - Math.max(0, z - 1.9) * 0.7;
  };
  const MID = -2.9;
  const land = r.batch(terrain(17, 11.4, 190, 138, (x, z) => height(x, z + MID)), 1);
  const water = bars(r, SEGS);
  const glints = bars(r, 30);
  const spark = r.batch(sphere(12, 8), 1);
  const at = (s: number): [number, number] => {
    const z = lerp(Z_NEAR, Z_FAR, s);
    return [course(z), z];
  };
  let goal = 0, lit = 0;
  const front = () => 0.45 + lit * 0.43;
  return {
    event(e) {
      if (e.type === 'learned') goal = clamp01(e.value);
    },
    busy: () => Math.abs(goal - lit) > 0.004,
    shot({ t, dt, enter, frame }) {
      lit = approach(lit, goal, 1.8, dt);
      const camera = headerCamera(frame, t, { pitch: 0.4, drop: 0.36, fog: [7.6, 15.5] });
      const [x, z] = at(front() * enter * 0.8);
      // Narrow screens: bring the bends in from the right edge.
      if (frame.hw < 260) camera.cx -= camera.px * 0.2;
      return { camera, point: { pos: [x, WATER + 0.25, z], power: 0.55, fall: 0.8 }, glow: { radius: camera.px * 0.8, power: 0.14 * enter }, floor: 0 };
    },
    draw({ t, enter, pal }) {
      const green = mixRGB(landTone(pal, pal.light ? 0.2 : -0.12), pal.accent, pal.light ? 0.1 : 0.035);
      land.reset().put(0, 0, MID, 1, 1, 1, NOROT, green, 0, 0.1);
      r.draw(land);
      water.reset();
      const reach = front() * enter;
      const still = mixRGB(pal.body, pal.deep, pal.light ? 0.7 : 0.3);
      for (let i = 0; i < SEGS; i++) {
        const [ax, az] = at(i / SEGS), [bx, bz] = at((i + 1) / SEGS);
        const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz);
        const s = (i + 0.5) / SEGS, on = 1 - smooth((s - reach) / 0.1 + 0.5);
        // Each piece sits a hair above the one before, so overlaps never flicker.
        water.put((ax + bx) / 2, WATER + i * 0.00012, (az + bz) / 2, halfWidth((az + bz) / 2) * 2, 0.01, l * 1.5, faceTo(dx / l, 0, dz / l), still, lerp(pal.light ? 0.36 : 0.1, pal.light ? 0.66 : 0.18, on), 0.4);
      }
      r.draw(water);
      glints.reset();
      for (let i = 0; i < 30; i++) {
        // Water flows towards the viewer. Short flecks, scattered across the width, that twinkle.
        const s = (((i * 0.618 - t * 0.022) % 1) + 1) % 1;
        if (s > reach) continue;
        const [x, z] = at(s), [nx, nz] = at(s + 0.01);
        const dx = nx - x, dz = nz - z, l = Math.hypot(dx, dz);
        const off = (((i * 0.3819) % 1) - 0.5) * halfWidth(z) * 1.5;
        const len = (0.05 + (i % 4) * 0.022) * (0.5 + 0.5 * Math.sin(t * 0.9 + i * 2.4)) * smooth(s * 12) * smooth((reach - s) * 12);
        glints.put(x - (dz / l) * off, WATER + 0.04, z + (dx / l) * off, 0.018, 0.01, len, faceTo(dx / l, 0, dz / l), mixRGB(pal.canvas, pal.accent, 0.15), pal.light ? 0 : 0.9, 0.2);
      }
      r.draw(glints);
      const [x, z] = at(front() * enter);
      spark.reset().put(x, WATER + 0.08, z, 0.065, 0.065, 0.065, NOROT, pal.accent, 0.92, 0);
      r.draw(spark);
    },
  };
};
