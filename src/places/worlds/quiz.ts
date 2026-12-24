/** Quiz: still water under the moon. A tap sends rings across it; a right answer lets paper lanterns go. */
import { PINE, boxLayer, forest, land, landLayer, moteLayer, skyLayer, treeLayer, waterLayer } from '../build';
import { STARFIELD, lowMist } from '../glsl';
import { fbm, norm, rand, ridged, ss } from '../noise';
import type { PlaceFactory } from '../place';
import { NIGHT_PINES, SNOW } from './home';

const RISE = 7;
// kind 0 floats where it is; kind 1 belongs to the burst and rises from uBurst (x, z, age).
const FLOAT = `
vec3 place(vec3 p, vec4 i, vec4 j){
  float a=i.w*6.28+uT*.12, c=cos(a), s=sin(a); p.xz*=.82+.18*p.y/j.y; p=vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c);
  if(j.w<.5) return p+vec3(i.x+sin(uT*.16+i.w*40.)*.5,.06+sin(uT*.7+i.w*30.)*.05,i.z+cos(uT*.13+i.w*20.)*.5);
  float age=uBurst.z-i.w*.9; if(uBurst.w<.5||age<0.||age>${RISE.toFixed(1)}) return vec3(0.,-90.,0.);
  float up=age*1.15+age*age*.16; return p*smoothstep(0.,.5,age)*smoothstep(${RISE.toFixed(1)},${(RISE - 1.5).toFixed(1)},age)+vec3(uBurst.x+i.x*(.5+age*.28)+sin(uT*.8+i.w*30.)*.4,up,uBurst.y+i.z*(.5+age*.28));
}`;
const PAPER = `
vec3 surface(vec3 n, vec3 d, float dist){
  float h=vL.y/vJ.y, flame=.86+.14*sin(uT*5.+vI.w*60.)*sin(uT*3.1+vI.w*20.), rib=smoothstep(.06,.02,abs(abs(n.x)>.5?vL.z:vL.x)-vJ.x*.5+.05);
  vec3 c=mix(vec3(2.1,1.05,.34),vec3(1.5,.42,.10),smoothstep(.1,1.,h))*flame; if(n.y>.5) c=vec3(1.9,1.1,.45)*flame; return c*(1.-.35*rib);
}`;
const HALO = `
vec3 drift(vec3 p, vec4 d){
  if(d.x<.5) return p+vec3(sin(uT*.16+d.w*40.)*.5,sin(uT*.7+d.w*30.)*.05,cos(uT*.13+d.w*20.)*.5);
  float age=uBurst.z-d.w*.9; if(uBurst.w<.5||age<0.||age>${RISE.toFixed(1)}) return vec3(0.,-90.,0.);
  return vec3(uBurst.x+p.x*(.5+age*.28)+sin(uT*.8+d.w*30.)*.4,age*1.15+age*age*.16+.3,uBurst.y+p.z*(.5+age*.28));
}
vec3 hue(vec3 p, vec4 d){ return p.y<-50.?vec3(0.):vec3(1.,.46,.15)*1.7; }`;
const MOON = `${STARFIELD}
vec3 heaven(vec3 d, vec3 c){
  vec3 m=normalize(vec3(.20,.135,-1.)); float s=dot(d,m), r=acos(clamp(s,-1.,1.))/.042; c+=starfield(d,.5)+vec3(.34,.42,.62)*(pow(max(s,0.),90.)*.32+pow(max(s,0.),900.)*.5);
  if(r<1.03){ vec3 e=normalize(cross(m,vec3(0,1,0))); vec2 u=vec2(dot(d,e),dot(d,cross(e,m)))*27.; float g=fbm(u*2.+4.)*.6+fbm(u*5.)*.4; c=mix(c,vec3(1.5,1.46,1.34)*(.55+.75*g)*(1.-.28*r*r),smoothstep(1.03,.97,r)); }
  return c;
}`;

export const quiz: PlaceFactory = (k) => {
  k.gpu.relief('rock');
  const h = (x: number, z: number) => {
    const shore = 40 + 9 * Math.sin(z * 0.03 + 2), side = ss(shore, shore + 42, Math.abs(x)), m = Math.max(side, ss(-92, -132, z));
    return -1.3 + m * (2 + ridged(x * 0.018 + 31, z * 0.018 + 8, 6) * 15) + ss(shore - 6, shore + 6, Math.abs(x)) * fbm(x * 0.2, z * 0.2, 3) * 2;
  };
  const r = rand(71), pines: number[] = [], box: number[] = [], halo: number[] = [];
  for (let i = 0; i < 20000 && pines.length < 1300 * 4; i++) {
    const z = 2 - r() * 125, x = (r() - 0.5) * 190, y = h(x, z);
    if (y > 0.3 && y < 7 && fbm(x * 0.1, z * 0.1, 3) > 0.42) pines.push(x, y - 0.12, z, 1.1 + r() * 1.3);
  }
  for (let i = 0; i < 34; i++) {
    const z = -7 - Math.pow(r(), 1.3) * 66, x = (r() - 0.5) * (12 - z * 0.75), id = r(), s = 0.42 + r() * 0.2;
    box.push(x, 0, z, id, s, s * 1.15, s, 0);
    halo.push(x, 0.35, z, 0, 1.5, 0, id);
  }
  for (let i = 0; i < 26; i++) {
    const a = r() * 6.28, d = Math.sqrt(r()) * 3.6, x = Math.cos(a) * d, z = Math.sin(a) * d * 0.8, id = r();
    box.push(x, 0, z, id, 0.42, 0.5, 0.42, 1);
    halo.push(x, 0.3, z, 1, 1.5, 0, id);
  }
  // Up to six rings at once; the oldest gives way.
  const rings = new Float32Array(24);
  let slot = 0, burst: [number, number, number, number] = [0, -14, 0, 0], left = 0;
  const ring = (x: number, z: number, power: number) => {
    rings.set([x, z, 0, power], slot * 4);
    slot = (slot + 1) % 6;
    left = Math.max(left, 5);
  };
  // Cards cover the middle of the water, so keep every response where it can be seen.
  const near = (p: [number, number]): [number, number] => {
    const z = Math.min(-9, Math.max(-24, p[1]));
    return [Math.max(z * 0.55, Math.min(-z * 0.55, p[0])), z];
  };
  const mist = lowMist(0.5);
  return {
    light: { sun: norm([0.2, 0.02, -1]), sunC: [0.42, 0.44, 0.66], zenith: [0.005, 0.01, 0.034], middle: [0.014, 0.034, 0.092], horizon: [0.05, 0.085, 0.17], air: [3, 9, 0.006, 0.5] },
    shot: (t, wide) => ({ eye: [Math.sin(t * 0.035) * 1.6, 3.6 + Math.sin(t * 0.05) * 0.25, 4], yaw: Math.sin(t * 0.03) * 0.05, pitch: 0, fov: wide ? 0.86 : 1.02, horizon: wide ? 0.5 : 0.46 }),
    sky: skyLayer(k, MOON),
    solid: [landLayer(k, land(k, 200, 180, 10, -190, (a) => 56 + 120 * a, h), SNOW, mist), treeLayer(k, forest(k, PINE, 6, pines), NIGHT_PINES, mist), boxLayer(k, box, PAPER, FLOAT)],
    water: waterLayer(k, [0.006, 0.02, 0.9, 0.36], [0.003, 0.009, 0.022]),
    glow: [moteLayer(k, halo, HALO, 70)],
    vals(_, __, dt) {
      for (let i = 0; i < 6; i++) rings[i * 4 + 2]! += dt;
      for (let i = 0; i < 6; i++) if (rings[i * 4 + 2]! > 6) rings[i * 4 + 3] = 0;
      burst = [burst[0], burst[1], burst[2] + dt, burst[3]];
      left = Math.max(0, left - dt);
      return { uRip: rings, uBurst: burst };
    },
    event(e, floor) {
      if (e.type !== 'tap' && e.type !== 'reveal') return;
      const p = floor(e.x, e.y);
      if (!p) return;
      const [x, z] = near(p);
      if (e.type === 'tap') return ring(x, z, 1);
      ring(x, z, e.correct ? 1.3 : 0.5);
      if (e.correct) {
        burst = [x, z, 0, 1];
        left = RISE + 1;
      }
    },
    busy: () => left > 0,
  };
};
