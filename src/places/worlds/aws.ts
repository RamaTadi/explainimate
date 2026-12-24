/** AWS: above the clouds. Data centres rise through them in regions, linked by streams of light. */
import { boxLayer, flowLayer, skyLayer, type Path } from '../build';
import { CLOUDS, STAY } from '../glsl';
import { norm, rand, type V3 } from '../noise';
import type { PlaceFactory } from '../place';
import { IN_CLOUD, cloudSea } from './cloudsea';

const REGIONS: [number, number, number][] = [[-15, -34, 1.05], [17, -46, 1.25], [-3, -78, 1.7], [-46, -72, 1.35], [46, -88, 1.6], [24, -122, 1.9], [-34, -128, 1.9], [72, -60, 1.2]];
// Racks: dark glass with horizontal server units, each with its status lights.
const RACK = `
vec3 surface(vec3 n, vec3 d, float dist){
  vec3 s=vJ.xyz, r=reflect(d,n); float seed=vI.w, fr=pow(1.-max(dot(-d,n),0.),3.), at=vJ.w, on=smoothstep(at-.06,at+.06,uLearn+.02);
  vec3 c=vec3(.030,.030,.045)*(uSunC*max(dot(n,uSun)*.7+.3,0.)*1.6+uMid*3.)+air(normalize(vec3(r.x,abs(r.y)*.6+.05,r.z)))*mix(.10,.65,fr);
  if(abs(n.y)<.5){
    float along=abs(n.x)>.5?vL.z:vL.x, wide=(abs(n.x)>.5?s.z:s.x)*.5; vec2 u=vec2(along/.42,vL.y/.34), i=floor(u), f=fract(u)-.5, w=fwidth(u);
    float near=smoothstep(1.,.3,max(w.x,w.y)), h=h1(i+seed*61.+n.xz*9.), unit=smoothstep(.40+w.y,.40,abs(f.y));
    float led=smoothstep(.26+w.x,.22,abs(f.x))*smoothstep(.17+w.y,.11,abs(f.y))*step(h,.24)*(.45+.55*step(.3,fract(h*13.+uT*(.15+h*.5))));
    vec3 tint=mix(vec3(1.,.58,.22),vec3(.35,.85,1.),step(.62,h1(i+3.7)));
    c*=mix(.8,.55+.6*unit,near); c+=tint*mix(.075,led*1.7,near)*mix(.12,1.,on);
    c+=vec3(1.,.55,.2)*smoothstep(.10,.02,wide-abs(along))*(.12+.75*on);
  } else c+=vec3(1.,.62,.28)*on*.5*smoothstep(.25,.05,min(s.x*.5-abs(vL.x),s.z*.5-abs(vL.z)));
  return c;
}`;
export const aws: PlaceFactory = (k) => {
  const r = rand(53), box: number[] = [], paths: Path[] = [], hubs: V3[] = [];
  REGIONS.forEach(([x, z, s], g) => {
    let top = 0;
    // Three availability zones per region, close together but separate.
    for (let a = 0; a < 3; a++) {
      const an = (a / 3) * 6.283 + g, cx = x + Math.cos(an) * 3.4 * s, cz = z + Math.sin(an) * 3.4 * s, h = (9 + r() * 7) * s, w = 2.1 * s;
      box.push(cx, -6, cz, r(), w, h + 6, w, g / 8.5);
      box.push(cx + w * 0.78, -6, cz + w * 0.2, r(), w * 0.62, h * 0.66 + 6, w * 0.8, g / 8.5);
      box.push(cx - w * 0.3, -6, cz + w * 0.78, r(), w * 0.7, h * 0.44 + 6, w * 0.62, g / 8.5);
      if (h > top) {
        top = h;
        hubs[g] = [cx, h + 0.2, cz];
      }
      paths.push({ pts: Array.from({ length: 9 }, (_, i): V3 => { const q = i / 8, b = ((a + 1) / 3) * 6.283 + g; return [cx + (x + Math.cos(b) * 3.4 * s - cx) * q, h * 0.5 + Math.sin(q * 3.14) * 1.4, cz + (z + Math.sin(b) * 3.4 * s - cz) * q]; }), width: 0.07, id: r(), at: g / 8.5 });
    }
  });
  hubs.forEach((a, i) => hubs.forEach((b, j) => {
    const d = Math.hypot(a[0] - b[0], a[2] - b[2]);
    if (i >= j || d > 92) return;
    for (let n = 0; n < 2; n++) {
      const p = Array.from({ length: 33 }, (_, m): V3 => { const q = m / 32, l = Math.sin(q * Math.PI); return [a[0] + (b[0] - a[0]) * q + l * (n ? 1.6 : 0), a[1] + (b[1] - a[1]) * q + l * (4 + d * 0.13 + n * 1.2), a[2] + (b[2] - a[2]) * q]; });
      paths.push({ pts: n ? p.reverse() : p, width: 0.08, id: r(), at: Math.max(i, j) / 8.5 });
    }
  }));
  return {
    light: { sun: norm([0.32, 0.055, -1]), sunC: [1.75, 0.66, 0.34], zenith: [0.012, 0.022, 0.085], middle: [0.055, 0.06, 0.19], horizon: [0.26, 0.13, 0.22], air: [5, 14, 0.0048, 0.5] },
    shot: (t, wide) => ({ eye: [Math.sin(t * 0.036) * 8, 13 + Math.sin(t * 0.05) * 1.2, 14 - 20 * (0.5 - 0.5 * Math.cos(t * 0.022))], yaw: 0.03 + Math.sin(t * 0.036) * 0.1, pitch: -0.08, fov: wide ? 0.84 : 1.02, horizon: wide ? 0.52 : 0.54 }),
    sky: skyLayer(k, `${CLOUDS} vec3 heaven(vec3 d, vec3 c){ return clouds(d,c,.35)+uSunC*smoothstep(.9990,.9994,dot(d,uSun))*2.5; }`),
    solid: [cloudSea(k, [0.3, 0.16, 0.1])],
    sheer: boxLayer(k, box, RACK, STAY, ...IN_CLOUD),
    glow: [flowLayer(k, paths, [0.34, 0.035, 0.22, 12], [1.2, 0.66, 0.26], [0.5, 0.85, 1.2], 1.6)],
  };
};
