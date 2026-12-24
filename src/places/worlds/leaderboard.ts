/** Leaderboard: three summits above the clouds before dawn, each with a beacon. The beacons flare when the board changes. */
import { flowLayer, land, landLayer, moteLayer, skyLayer, type Path } from '../build';
import { STARFIELD } from '../glsl';
import { norm, rand, ridged, vn, type V3 } from '../noise';
import type { PlaceFactory } from '../place';
import { IN_CLOUD, cloudSea } from './cloudsea';
import { SNOW } from './home';

const PEAKS: [number, number, number, number][] = [[0, -62, 27, 23], [-20, -52, 17.5, 16], [20, -54, 14.5, 15]];
const LIGHTS: V3[] = [[1.5, 0.92, 0.34], [0.8, 0.98, 1.3], [1.35, 0.58, 0.3]];
const SPARK = `vec3 drift(vec3 p, vec4 d){ float a=fract(uT*(.05+.05*d.z)+d.w); return p+vec3(sin(a*9.+d.w*40.)*(.2+a),a*15.,cos(a*9.+d.w*40.)*(.2+a)); }
vec3 hue(vec3 p, vec4 d){ float a=fract(uT*(.05+.05*d.z)+d.w); vec3 c=d.x<.5?vec3(1.5,.92,.34):(d.x<1.5?vec3(.8,.98,1.3):vec3(1.35,.58,.3)); return c*sin(a*3.14)*(.5+uBurst.w); }`;

export const leaderboard: PlaceFactory = (k) => {
  k.gpu.relief('rock');
  const h = (x: number, z: number) => {
    let y = -9;
    for (const [px, pz, top, wide] of PEAKS) {
      const dx = x - px, dz = z - pz, d = Math.hypot(dx, dz) / wide, a = Math.atan2(dz, dx);
      // Ridges run down from each summit.
      const spine = 0.82 + 0.18 * Math.cos(a * 5 + vn(px + d * 4, a) * 3), c = Math.pow(Math.max(0, 1 - d * spine), 1.12);
      y = Math.max(y, -9 + (top + 9) * c + ridged(x * 0.075 + px, z * 0.075, 5) * 5.5 * Math.min(1, d * 3) * Math.min(1, c * 5));
    }
    return y;
  };
  const r = rand(37), beams: Path[][] = [[], [], []], sparks: number[] = [];
  PEAKS.forEach(([x, z, top], i) => {
    const y = h(x, z);
    for (let j = 0; j < 9; j++) {
      const a = r() * 6.28, d = j ? r() * 0.45 : 0;
      beams[i]!.push({ pts: Array.from({ length: 12 }, (_, m): V3 => [x + Math.cos(a) * d * (1 + m * 0.12), y - 0.3 + (m * (top + 30)) / 11, z + Math.sin(a) * d]), width: j ? 0.1 : 0.62, id: r(), at: 0 });
    }
    for (let j = 0; j < 34; j++) sparks.push(x, y, z, i, 0.06 + r() * 0.12, r(), r());
  });
  let since = 9;
  return {
    light: { sun: norm([0.1, 0.035, -1]), sunC: [1.2, 0.46, 0.32], zenith: [0.005, 0.012, 0.045], middle: [0.026, 0.05, 0.135], horizon: [0.2, 0.135, 0.23], air: [3.5, 10, 0.0046, 0.52] },
    shot: (t, wide) => ({ eye: [Math.sin(t * 0.038) * 9, 13 + Math.sin(t * 0.05), wide ? 14 : 42], yaw: Math.sin(t * 0.038) * 0.12, pitch: -0.02, fov: wide ? 0.84 : 1.08, horizon: wide ? 0.55 : 0.58 }),
    sky: skyLayer(k, `${STARFIELD} vec3 heaven(vec3 d, vec3 c){ return c+starfield(d,.7)*smoothstep(.05,.4,d.y); }`),
    solid: [cloudSea(k, [0.06, 0.1, 0.2])],
    sheer: landLayer(k, land(k, 250, 230, -14, -112, () => 62, h), SNOW, ...IN_CLOUD),
    glow: [...beams.map((b, i) => flowLayer(k, b, [0.3, 0.05, 0.5, 5], LIGHTS[i]!, LIGHTS[i]!, 1.1)), moteLayer(k, sparks, SPARK, 12)],
    vals(_, __, dt) {
      since += dt;
      const flare = Math.exp(-since * 0.9) * Math.min(1, since * 4);
      return { uLearn: 1, uBurst: [0, 0, 0, flare * 2.4] };
    },
    event(e) {
      if (e.type === 'sweep') since = 0;
    },
    busy: () => since < 4,
  };
};
