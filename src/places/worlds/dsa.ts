/** DSA: a tree of light. Every branch splits in two, searches run from root to leaf, and leaves open as you learn. */
import { flowLayer, land, landLayer, moteLayer, skyLayer, waterLayer, type Path } from '../build';
import { STARFIELD, lowMist } from '../glsl';
import { fbm, norm, rand, ridged, ss, type V3 } from '../noise';
import type { PlaceFactory } from '../place';

const Z = -38;
const MOSS = `
vec3 surface(vec3 n, vec3 d, float dist){
  vec3 g; float fine=1./(1.+dist*.012), a=relief(uLeaf,vP*.16,n,g); n=normalize(n-g*1.3*fine);
  vec3 alb=mix(vec3(.012,.022,.034),vec3(.040,.075,.085),a), c=alb*(vec3(.16,.22,.46)*max(dot(n,normalize(vec3(-.5,.6,.5))),0.)*1.8+uMid*2.);
  vec3 L=vec3(0.,11.,${Z.toFixed(1)})-vP; float r=length(L); return c+vec3(.62,.72,1.2)*alb*max(dot(n,L/r)*.6+.4,0.)*260./(60.+r*r)*(.35+uLearn);
}`;
const LEAF = `vec3 drift(vec3 p, vec4 d){ return p+vec3(sin(uT*.5+d.w*30.)*.16,sin(uT*.4+d.w*50.)*.10,cos(uT*.45+d.w*20.)*.16); }
vec3 hue(vec3 p, vec4 d){ float on=smoothstep(d.x-.02,d.x+.02,uLearn+.03); vec3 c=mix(vec3(.55,.70,1.35),vec3(1.3,.62,.95),smoothstep(.35,.95,d.z)); c=mix(c,vec3(1.35,.88,.42),step(.93,d.w)); return c*mix(.16,1.1+.38*sin(uT*(.5+d.w)+d.w*70.),on); }`;
const FALL = `vec3 drift(vec3 p, vec4 d){ float a=fract(uT*(.016+.016*d.z)+d.w); return p+vec3(sin(uT*.35+d.w*40.)*1.6+a*3.,-p.y*a,cos(uT*.3+d.w*30.)*1.6); }
vec3 hue(vec3 p, vec4 d){ float a=fract(uT*(.016+.016*d.z)+d.w); return vec3(.75,.75,1.3)*sin(a*3.14)*step(d.x,uLearn+.2)*.8; }`;

export const dsa: PlaceFactory = (k) => {
  k.gpu.relief('rock');
  k.gpu.relief('leaf');
  const h = (x: number, z: number) => {
    const d = Math.hypot(x, (z - Z) * 1.1), back = ss(-88, -140, z), side = ss(44, 86, Math.abs(x));
    return -1.4 + 3.9 * Math.exp(-d * d / 105) * (0.8 + 0.4 * fbm(x * 0.2, z * 0.2, 3)) + Math.max(back, side) * (2 + ridged(x * 0.02 + 21, z * 0.02 + 2, 6) * 17);
  };
  const r = rand(83), limbs: Path[] = [], leaves: number[] = [], falling: number[] = [], foot: V3 = [0, h(0, Z) - 0.2, Z];
  const DEPTH = 9;
  let count = 0;
  type Node = { at: V3; dir: V3; len: number; level: number};
  const grow = (n: Node, trail: V3[]) => {
    // A limb bends a little on its way, then hands over to exactly two children.
    const seg = 5, pts: V3[] = [n.at];
    let p = n.at, d = n.dir;
    for (let i = 0; i < seg; i++) {
      d = norm([d[0] + (r() - 0.5) * 0.16, d[1] + 0.05 - n.level * 0.012, d[2] + (r() - 0.5) * 0.16]);
      p = [p[0] + (d[0] * n.len) / seg, p[1] + (d[1] * n.len) / seg, p[2] + (d[2] * n.len) / seg];
      pts.push(p);
    }
    const all = [...trail, ...pts];
    if (n.level >= DEPTH - 1) {
      const at = r() * 0.98;
      for (let i = 0; i < 15; i++) leaves.push(p[0] + (r() - 0.5) * 2, p[1] + (r() - 0.5) * 1.5, p[2] + (r() - 0.5) * 2, at + (r() - 0.5) * 0.03, 0.16 + Math.pow(r(), 3) * 0.42, Math.min(1, Math.max(0, (p[1] - 6) / 14 + (r() - 0.5) * 0.3)), r());
      // One strand per leaf, wound round the limb. Few start at the root, so the trunk stays readable.
      const c = count++, from = c % 16 === 0 ? 0 : c % 8 === 0 ? 1 : c % 4 === 0 ? 3 : c % 2 === 0 ? 4 : 6, a0 = r() * 6.28, turn = (r() - 0.5) * 7;
      const strand = all.map((q, i): V3 => {
        const lv = i / 6, w = 0.6 * Math.pow(0.62, lv) * (1 + 1.1 * Math.exp(-lv * 4)), a = a0 + (i / all.length) * turn;
        return [q[0] + Math.cos(a) * w, q[1], q[2] + Math.sin(a) * w];
      });
      limbs.push({ pts: strand.slice(from * 6), width: 0.13 - from * 0.012, id: r(), at: c % 5 === 0 ? 0 : at });
      if (r() < 0.5) falling.push(p[0], p[1], p[2], r(), 0.08 + r() * 0.1, r(), r());
      return;
    }
    const spread = 0.58 - n.level * 0.018, a = r() * 6.28, side: V3 = [Math.cos(a), 0, Math.sin(a)];
    for (const s of [-1, 1]) {
      const v: V3 = norm([d[0] + side[0] * s * spread * (1.1 + r() * 0.3), d[1] * (0.92 - n.level * 0.02), d[2] + side[2] * s * spread * (1.1 + r() * 0.3)]);
      grow({ at: p, dir: v, len: n.len * (0.76 + r() * 0.1), level: n.level + 1 }, all);
    }
  };
  grow({ at: foot, dir: [0.04, 1, 0], len: 4.6, level: 0 }, []);
  const mist = lowMist(0.5);
  return {
    light: { sun: norm([0.02, 0.05, -1]), sunC: [0.28, 0.28, 0.66], zenith: [0.003, 0.004, 0.02], middle: [0.009, 0.016, 0.06], horizon: [0.03, 0.05, 0.14], air: [3, 7, 0.0062, 0.5] },
    shot: (t, wide) => {
      const a = Math.sin(t * 0.034) * 0.16, far = wide ? 54 : 58, x = Math.sin(a) * far;
      return { eye: [x + (wide ? -10 : 0), 3.4 + Math.sin(t * 0.05) * 0.5, Z + Math.cos(a) * far - 6 * (0.5 - 0.5 * Math.cos(t * 0.022))], yaw: -a, pitch: 0, fov: wide ? 0.78 : 0.94, horizon: wide ? 0.6 : 0.62 };
    },
    sky: skyLayer(k, `${STARFIELD} vec3 heaven(vec3 d, vec3 c){ return c+starfield(d,.6); }`),
    solid: [landLayer(k, land(k, 200, 190, 10, -190, (a) => 46 + 120 * a, h), MOSS, mist)],
    water: waterLayer(k, [0.007, 0.022, 1, 0.4], [0.003, 0.007, 0.02]),
    glow: [flowLayer(k, limbs, [0.24, 0.05, 0.3, 8], [0.42, 0.55, 1.15], [0.85, 0.5, 1.05], 0.6), moteLayer(k, leaves, LEAF, 13), moteLayer(k, falling, FALL, 8)],
  };
};
