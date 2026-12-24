/** Data Engineering: a data lake at night. Streams of data run down from every ridge and fill it with light. */
import { flowLayer, land, landLayer, moteLayer, skyLayer, waterLayer, boxLayer, type Path } from '../build';
import { STARFIELD, STAY, lowMist } from '../glsl';
import { fbm, norm, rand, ridged, ss, type V3 } from '../noise';
import type { PlaceFactory } from '../place';

const LAKE: [number, number] = [0, -52];
const BASALT = `
vec3 surface(vec3 n, vec3 d, float dist){
  vec3 g,g2; float fine=1./(1.+dist*.011), a=relief(uRock,vP*.07,n,g), b=relief(uRock,vP*.26+.4,n,g2); n=normalize(n-(g*1.6+g2*.8*fine)*fine);
  vec3 alb=mix(vec3(.030,.040,.058),vec3(.105,.125,.165),a*.6+b*.4), moon=normalize(vec3(.5,.62,.5));
  vec3 c=alb*(vec3(.16,.26,.48)*max(dot(n,moon),0.)*1.9+uMid*(.8+.4*n.y)*1.6);
  // The lake lights the slopes that face it.
  vec3 L=vec3(0.,3.,-52.)-vP; float r=length(L); c+=vec3(.10,.75,1.)*alb*max(dot(n,L/r)*.6+.4,0.)*60./(40.+r*r*.32)*(.35+uLearn);
  return c;
}`;
const MASTS = `
vec3 surface(vec3 n, vec3 d, float dist){
  float lit=smoothstep(.14,.0,abs(fract(vL.y*1.1)-.5)-.10)*(1.-abs(n.y)), run=pow(.5+.5*sin(vL.y*.7+uT*1.6+vI.w*20.),6.);
  vec3 c=vec3(.02,.026,.036)*(1.+max(dot(n,normalize(vec3(.5,.62,.5))),0.)*2.);
  return c+mix(vec3(.10,.72,1.),vec3(1.,.68,.3),step(.7,vI.w))*(lit*(.22+run*1.2)+step(.5,n.y)*2.)*step(vI.w,.25+uLearn);
}`;
const SPRAY = `vec3 drift(vec3 p, vec4 d){ float a=fract(uT*(.03+.04*d.z)+d.w); return p+vec3(sin(uT*.4+d.w*40.)*1.2,a*9.,cos(uT*.3+d.w*30.)*1.2); }
vec3 hue(vec3 p, vec4 d){ float a=fract(uT*(.03+.04*d.z)+d.w); return mix(vec3(.15,.8,1.),vec3(1.,.8,.45),step(.8,d.z))*sin(a*3.14)*step(d.x,uLearn+.15); }`;

export const dataEngineering: PlaceFactory = (k) => {
  k.gpu.relief('rock');
  const h = (x: number, z: number) => {
    const d = Math.hypot((x - LAKE[0]) / 1.25, (z - LAKE[1]) * (z > LAKE[1] ? 0.62 : 0.95)) * (1 + 0.3 * (fbm(x * 0.03 + 5, z * 0.03, 2) - 0.4)), up = ss(24, 78, d);
    return -1.6 + ss(20, 34, d) * (2 + fbm(x * 0.09, z * 0.09, 4) * 3) + up * (4 + ridged(x * 0.018 + 9, z * 0.018 + 6, 7) * 31);
  };
  const r = rand(31), paths: Path[] = [], masts: number[] = [], spray: number[] = [];
  const grow = (x: number, z: number, at: number, width: number) => {
    // Follow the steepest way down, with a little pull towards the lake so nothing gets stuck.
    const pts: V3[] = [];
    let vx = 0, vz = 0;
    for (let i = 0; i < 170; i++) {
      const y = h(x, z), dl = Math.hypot(LAKE[0] - x, LAKE[1] - z), e = 0.8;
      pts.push([x, Math.max(y, 0) + 0.14, z]);
      if (y < -0.5) {
        // Then glide out over the water and fade into the deep.
        for (let j = 1; j <= 8; j++) pts.push([x + vx * j * 1.1, 0.1, z + vz * j * 1.1]);
        return pts.length > 14 ? paths.push({ pts, width, id: r(), at }) : 0;
      }
      const gx = (h(x + e, z) - h(x - e, z)) / (2 * e), gz = (h(x, z + e) - h(x, z - e)) / (2 * e), gl = Math.hypot(gx, gz) + 0.15;
      vx = vx * 0.72 + (-gx / gl + ((LAKE[0] - x) / dl) * 0.55) * 0.28;
      vz = vz * 0.72 + (-gz / gl + ((LAKE[1] - z) / dl) * 0.55) * 0.28;
      const l = Math.hypot(vx, vz) || 1;
      x += (vx / l) * 0.95;
      z += (vz / l) * 0.95;
    }
    return 0;
  };
  for (let i = 0; i < 130; i++) {
    const a = r() * 6.283, d = 44 + r() * 46, x = LAKE[0] + Math.cos(a) * d * 1.2, z = LAKE[1] + Math.sin(a) * d;
    if (z < 6) grow(x, z, i < 16 ? 0 : r() * 0.95, 0.1 + r() * 0.12);
  }
  // Sources: masts on the shoulders of the hills.
  for (let i = 0; i < 46; i++) {
    const a = r() * 6.283, d = 40 + r() * 30, x = Math.cos(a) * d * 1.15, z = LAKE[1] + Math.sin(a) * d;
    if (z > -10 && Math.abs(x) < 16) continue;
    masts.push(x, h(x, z) - 0.6, z, r(), 0.32, 4 + r() * 6, 0.32, 0);
  }
  for (let i = 0; i < 300; i++) {
    const a = r() * 6.283, d = Math.sqrt(r()) * 24;
    spray.push(Math.cos(a) * d * 1.2, 0.1, LAKE[1] + Math.sin(a) * d, r(), 0.05 + r() * 0.15, r(), r());
  }
  const mist = lowMist(0.4);
  return {
    light: { sun: norm([-0.25, 0.02, -1]), sunC: [0.16, 0.3, 0.55], zenith: [0.002, 0.006, 0.02], middle: [0.006, 0.026, 0.066], horizon: [0.022, 0.085, 0.14], air: [3, 9, 0.0042, 0.56] },
    shot: (t, wide) => ({ eye: [Math.sin(t * 0.038) * 7, 13.5 + Math.sin(t * 0.05), 14 - 14 * (0.5 - 0.5 * Math.cos(t * 0.024))], yaw: Math.sin(t * 0.038) * 0.09, pitch: -0.17, fov: wide ? 0.84 : 1.02, horizon: wide ? 0.4 : 0.44 }),
    sky: skyLayer(k, `${STARFIELD} vec3 heaven(vec3 d, vec3 c){ return c+starfield(d,.7); }`),
    solid: [landLayer(k, land(k, 240, 220, 22, -190, (a) => 48 + 120 * a, h), BASALT, mist), boxLayer(k, masts, MASTS, STAY)],
    water: waterLayer(k, [0.008, 0.024, 1, 0.3], [0.003, 0.012, 0.024], `vec3 over(vec3 c, vec3 p, float dist){
      vec2 q=p.xz-vec2(0.,-52.); float r=length(q*vec2(.8,1.)), a=n2(q*.35+uT*.15)*.6+n2(q*.9-uT*.2)*.4, ring=pow(.5+.5*sin(r*.55-uT*.5+a*2.5),4.);
      return c+mix(vec3(.02,.42,.62),vec3(.25,.95,.95),a*ring)*exp(-r*r/520.)*(.18+.34*a+.45*ring)*(.22+.9*uLearn)*uFade*1.15; }`),
    glow: [flowLayer(k, paths, [0.5, 0.07, 0.36, 9], [0.08, 0.72, 1.1], [1.15, 0.66, 0.26], 1.2), moteLayer(k, spray, SPRAY, 10)],
  };
};
