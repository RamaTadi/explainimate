/** Leaderboard: three turned-metal medals. One band of light sweeps them, once per visit or period change. */
import { polygon, quad, solid } from '../geometry';
import { NOROT, axisAngle, mixRGB, qmul, smooth, type SceneFactory } from '../kit';

export const medals: SceneFactory = (r) => {
  const disc = solid(polygon(72), [[0.12, 0.075], [0.09, 0.1], [0.03, 0.1], [0, 0.07], [0, -0.07], [0.03, -0.1]]);
  const discs = r.batch(disc, 3);
  const boss = r.batch(solid(polygon(6, 0.3), [[0.07, 0.17], [0, 0.1], [0, 0]]), 3);
  const shade = r.batch(quad(), 3);
  const spots = [
    { x: 0, y: 0.06, z: 0.5, s: 0.95 },
    { x: -1.3, y: -0.16, z: -0.55, s: 0.72 },
    { x: 1.3, y: -0.24, z: -0.8, s: 0.63 },
  ];
  let since = 0;
  return {
    event(e) {
      if (e.type === 'sweep' && since > 1.2) since = 0;
    },
    busy: () => since < 2.6,
    shot({ t, dt, enter, frame }) {
      since += dt;
      const px = Math.min(frame.hw / 1.95, frame.hh / 1.02);
      const s = smooth(since / 2.4);
      return {
        camera: { cx: frame.cx, cy: frame.cy, px, dist: 7, pitch: 0.06, yaw: Math.sin(t * 0.16) * 0.1, fog: [7, 11] },
        // The warm light travels with the sweep and comes to rest behind first place.
        point: { pos: [-2.6 + s * 3.5, 1.05, 1.15], power: (0.62 + Math.sin(s * Math.PI) * 0.75) * enter, fall: 0.75 },
        glow: { radius: px * 1.7, power: 0.12 * enter },
      };
    },
    draw({ t, enter, pal }) {
      discs.reset();
      boss.reset();
      shade.reset();
      spots.forEach((p, i) => {
        const e = smooth(enter * 1.5 - i * 0.22);
        const q = qmul(axisAngle(0, 1, 0, (1 - e) * 1.9 - p.x * 0.16 + Math.sin(t * 0.33 + i * 1.7) * 0.13), axisAngle(1, 0, 0, -0.1 + Math.sin(t * 0.27 + i) * 0.05));
        const s = p.s * (0.7 + 0.3 * e);
        discs.put(p.x, p.y, p.z, s, s, s, q, mixRGB(pal.body, pal.deep, i * 0.3), 0, 0.8);
        boss.put(p.x, p.y, p.z, s, s, s, q, pal.body, i === 0 ? 0.8 : 0, 0.7);
        shade.put(p.x + 0.16, p.y - 0.16, p.z - 0.5, s * 1.3, s * 1.3, 1, NOROT, pal.shadow, pal.light ? 0.26 : 0.5);
      });
      r.draw(shade, { shadow: true });
      r.draw(discs, { engrave: 1, sweep: 0.5 + t * 0.09 + smooth(since / 2.4) * Math.PI });
      r.draw(boss);
    },
  };
};
