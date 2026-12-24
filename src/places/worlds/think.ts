/** Think: a path through a misty forest that keeps forking. Lanterns mark every choice. */
import { PINE, boxLayer, flowLayer, forest, land, landLayer, moteLayer, skyLayer, treeLayer, type Path } from '../build';
import { STARFIELD, STAY, lowMist } from '../glsl';
import { fbm, norm, rand, ridged, ss, type V3 } from '../noise';
import type { PlaceFactory } from '../place';

const EARTH = `
vec3 surface(vec3 n, vec3 d, float dist){
  vec3 g; float fine=1./(1.+dist*.014), a=relief(uLeaf,vP*.30,n,g); n=normalize(n-g*1.2*fine);
  float way=vE; vec3 alb=mix(mix(vec3(.018,.040,.034),vec3(.040,.070,.040),a),vec3(.16,.12,.085)*(.6+.6*a),way);
  vec3 c=alb*(vec3(.18,.26,.46)*max(dot(n,normalize(vec3(-.4,.75,.4))),0.)*1.5+uMid*2.+uHor*.5);
  return c+vec3(1.25,.60,.20)*(way*.20+smoothstep(0.,.6,way)*.05)*(.6+.4*sin(vP.z*.35+uT*.6))*(alb*4.+.10);
}`;
const FIR = `
vec3 surface(vec3 n, vec3 d, float dist){
  vec3 alb=mix(vec3(.010,.028,.026),vec3(.030,.062,.048),vE.x);
  float edge=pow(1.-abs(dot(n,d)),2.); return alb*(.2+.8*vE.y)*(vec3(.18,.26,.46)*max(dot(n,normalize(vec3(-.4,.75,.4))),0.)*2.+uMid*2.4)+uHor*edge*.10*vE.y+vec3(1.,.48,.16)*alb*exp(-max(vP.y-.2,0.)*.55)*exp(-abs(vP.x)*.05)*1.2;
}`;
const LAMP = `vec3 surface(vec3 n, vec3 d, float dist){ if(vJ.w<.5) return vec3(.016,.016,.018); return vec3(3.,1.45,.45)*(.88+.12*sin(uT*4.+vI.w*50.))*(abs(n.y)>.5?.4:1.); }`;
const HALO = `vec3 drift(vec3 p, vec4 d){ return d.x>.5?p+vec3(sin(uT*.4+d.w*30.)*1.4,sin(uT*.5+d.w*50.)*.6,cos(uT*.35+d.w*20.)*1.4):p; }
vec3 hue(vec3 p, vec4 d){ return d.x>.5?vec3(.75,.95,.45)*pow(.5+.5*sin(uT*(.8+d.z)+d.w*60.),3.)*.8:vec3(1.,.46,.15)*1.7; }`;

export const think: PlaceFactory = (k) => {
  k.gpu.relief('leaf');
  const r = rand(13), ways: V3[][] = [], lamps: number[] = [], halo: number[] = [];
  const hill = (x: number, z: number) => (fbm(x * 0.045 + 6, z * 0.045 + 3, 3) - 0.42) * 7 + ss(24, 90, Math.abs(x)) * 13 + ss(-70, -150, z) * (4 + ridged(x * 0.02, z * 0.02 + 4, 5) * 22) - ss(10, -30, z) * 0.5;
  // The way splits in two, three times over.
  const walk = (x: number, z: number, lean: number, level: number) => {
    const pts: V3[] = [], n = level ? 15 : 13;
    let v = lean;
    for (let i = 0; i <= n; i++) {
      pts.push([x, 0, z]);
      v = v * 0.93 + lean * 0.35 * 0.07 + (r() - 0.5) * 0.14;
      x += v;
      z -= 1.5;
    }
    ways.push(pts);
    if (level < 3) for (const s of [-1, 1]) walk(x, z, v * 0.4 + s * (1.02 - level * 0.12), level + 1);
  };
  walk(-0.5, 14, 0.05, 0);
  const all = ways.flat(), away = (x: number, z: number) => {
    let best = 99;
    for (let i = 0; i + 1 < all.length; i++) {
      const a = all[i]!, b = all[i + 1]!;
      if (a[2] - z > 3 || z - a[2] > 3 || b[2] > a[2]) continue;
      const dx = b[0] - a[0], dz = b[2] - a[2], q = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[2]) * dz) / (dx * dx + dz * dz)));
      best = Math.min(best, Math.hypot(x - a[0] - dx * q, z - a[2] - dz * q));
    }
    return best;
  };
  const h = (x: number, z: number) => hill(x, z) * (Math.abs(x) < 50 && z > -84 ? 0.35 + 0.65 * ss(1, 9, away(x, z)) : 1);
  const paths: Path[] = ways.map((w) => ({ pts: w.map((p): V3 => [p[0], h(p[0], p[2]) + 0.12, p[2]]), width: 0.12, id: r(), at: 0 }));
  const lamp = (x: number, z: number) => {
    const y = h(x, z), id = r();
    lamps.push(x, y - 0.2, z, id, 0.07, 1.75, 0.07, 0, x, y + 1.5, z, id, 0.3, 0.4, 0.3, 1);
    halo.push(x, y + 1.7, z, 0, 1.25, 0, id);
  };
  ways.forEach((w) => {
    for (let i = 3; i < w.length; i += 6) lamp(w[i]![0] + (i % 12 === 3 ? 1.5 : -1.5), w[i]![2]);
  });
  const trees: number[] = [];
  for (let i = 0; i < 26000 && trees.length < 2600 * 4; i++) {
    const z = 10 - Math.pow(r(), 1.1) * 130, x = (r() - 0.5) * (70 - z * 0.9);
    if (fbm(x * 0.08 + 2, z * 0.08, 3) < 0.36 || (z > -84 && Math.abs(x) < 50 && away(x, z) < 2.6 + r()) || Math.hypot(x, z - 16) < 8) continue;
    trees.push(x, h(x, z) - 0.15, z, 2.4 + r() * 3.4);
  }
  for (let i = 0; i < 90; i++) {
    const x = (r() - 0.5) * 40, z = 8 - r() * 60;
    halo.push(x, h(x, z) + 0.8 + r() * 2.5, z, 1, 0.06 + r() * 0.07, r(), r());
  }
  const mist = lowMist(0.2);
  return {
    light: { sun: norm([0.12, 0.06, -1]), sunC: [0.3, 0.36, 0.5], zenith: [0.004, 0.013, 0.034], middle: [0.013, 0.045, 0.075], horizon: [0.05, 0.115, 0.15], air: [4, 9, 0.0088, 0.56] },
    shot: (t, wide) => ({ eye: [Math.sin(t * 0.04) * 1.6, 8.6 + Math.sin(t * 0.05) * 0.5, 19 - 12 * (0.5 - 0.5 * Math.cos(t * 0.024))], yaw: Math.sin(t * 0.04) * 0.05, pitch: -0.18, fov: wide ? 0.84 : 1, horizon: wide ? 0.4 : 0.44 }),
    sky: skyLayer(k, `${STARFIELD} vec3 heaven(vec3 d, vec3 c){ return c+starfield(d,.3)*.7; }`),
    solid: [landLayer(k, land(k, 210, 230, 24, -180, (a) => 40 + 110 * a, h, (x, z) => (Math.abs(x) < 50 && z > -84 ? 1 - ss(0.5, 1.5, away(x, z)) : 0)), EARTH, mist), treeLayer(k, forest(k, PINE, 7, trees), FIR, mist), boxLayer(k, lamps, LAMP, STAY)],
    glow: [flowLayer(k, paths, [0.1, 0.06, 0.3, 10], [1.2, 0.6, 0.22], [1.2, 0.75, 0.35], 1), moteLayer(k, halo, HALO, 60)],
    vals: () => ({ uLearn: 1 }),
  };
};
