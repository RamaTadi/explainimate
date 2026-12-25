/** Today: ridges in haze. The sun climbs one step for every card reviewed. */
import { sphere, terrain } from '../geometry';
import { NOROT, approach, clamp01, mixRGB, type SceneFactory } from '../kit';

export const dawn: SceneFactory = (r) => {
  const LAYERS = 5;
  const ridges = Array.from({ length: LAYERS }, (_, k) => {
    const s = k * 7.3 + 2;
    const wave = (x: number) => 0.5 + 0.28 * Math.sin(x * 0.7 + s) + 0.17 * Math.sin(x * 1.63 + s * 2.1) + 0.08 * Math.sin(x * 3.7 + s * 0.7);
    // Peaks fall away to the front and back; small folds catch the low light.
    return r.batch(
      terrain(16, 2.4, 150, 16, (x, z) => (wave(x) + 0.07 * Math.sin(x * 5 + z * 6 + s) + 0.018 * Math.sin(x * 11 - z * 9)) * Math.exp(-z * z * 1.5) * (0.7 + k * 0.2) - 0.3 - Math.max(0, z) * 0.5),
      1,
    );
  });
  const sun = r.batch(sphere(28, 18), 1);
  let goal = 0, height = 0, nudge = 0;
  return {
    event(e) {
      if (e.type === 'progress') {
        if (e.value > goal) nudge = 1.4;
        goal = clamp01(e.value);
      }
    },
    busy: () => nudge > 0 || Math.abs(goal - height) > 0.004,
    shot({ t, dt, enter, frame }) {
      height = approach(height, goal, 2.6, dt);
      nudge = Math.max(0, nudge - dt);
      const px = Math.max(frame.hh / 1.25, frame.hw / 4.6);
      const y = -0.1 + 0.62 * enter + height * 0.95;
      return {
        camera: { cx: frame.cx, cy: frame.cy + px * 0.42, px, dist: 9, pitch: 0.1, yaw: Math.sin(t * 0.06) * 0.05, fog: [6.5, 17.5] },
        point: { pos: [1.55, y + 0.05, -5.4], power: 1.7 + height * 0.8 + nudge * 0.35, fall: 0.1 },
        glow: { radius: px * (1.5 + height * 0.8), power: (0.3 + 0.16 * height + 0.05 * nudge) * enter },
        floor: 0,
      };
    },
    draw({ t, enter, pal }) {
      sun.reset().put(1.55, -0.1 + 0.62 * enter + height * 0.95, -6.2, 0.36, 0.36, 0.36, NOROT, pal.accent, 0.94, 0);
      r.draw(sun);
      ridges.forEach((b, k) => {
        const far = k / (LAYERS - 1);
        b.reset().put(Math.sin(t * 0.05 + k) * 0.1 * (1 - far), -0.62 + far * 0.18, 1.6 - k * 1.55, 1, 1, 1, NOROT, mixRGB(pal.light ? pal.deep : pal.canvas, pal.light ? pal.body : pal.deep, pal.light ? 0.15 + far * 0.7 : 0.45 + far * 0.75), 0, 0.12);
        r.draw(b);
      });
    },
  };
};
