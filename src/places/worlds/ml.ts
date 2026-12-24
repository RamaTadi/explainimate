/** Machine Learning: gradient descent as a landscape. Lights roll down the contours to the lowest point of the valley. */
import { flowLayer, land, landLayer, moteLayer, skyLayer, type Path } from '../build';
import { STARFIELD } from '../glsl';
import { fbm, norm, rand, ridged, ss, type V3 } from '../noise';
import type { PlaceFactory } from '../place';

const MIN: V3 = [3, 0, -46];
const LOSS = `
vec3 surface(vec3 n, vec3 d, float dist){
  vec3 g; float fine=1./(1.+dist*.012), a=relief(uRock,vP*.09,n,g); vec3 m=normalize(n-g*1.0*fine);
  vec3 alb=mix(vec3(.026,.026,.048),vec3(.085,.080,.13),a);
  vec3 c=alb*(vec3(.30,.26,.55)*max(dot(m,normalize(vec3(-.5,.6,.45))),0.)*1.5+uMid*2.2);
  // The minimum glows and lights the slopes around it.
  vec3 L=vec3(${MIN[0].toFixed(1)},3.2,${MIN[2].toFixed(1)})-vP; float r=length(L); c+=vec3(1.5,.62,.22)*(alb*3.2+.012)*max(dot(m,L/r)*.7+.3,0.)*90./(26.+r*r*.30);
  // Contour lines: equal height means equal error. They light from the rim inwards.
  float q=vP.y*.72, w=fwidth(q), f=abs(fract(q)-.5), line=smoothstep(.5-w*1.7,.5,f)*smoothstep(.9,.3,w), major=step(4.5,mod(floor(q+.5),5.)+.01);
  float height=clamp(vP.y/20.,0.,1.), lit=smoothstep(1.05-uLearn*1.15,1.2-uLearn*1.15,height+.12), wave=pow(.5+.5*sin(vP.y*.55+uT*.55),5.);
  vec3 tint=mix(vec3(1.25,.55,.22),vec3(.42,.36,1.25),smoothstep(0.,.55,height));
  return c+tint*line*(.10+(.42+.3*major+wave*.8)*lit)*smoothstep(27.,17.,vP.y);
}`;
const EMBER = `vec3 drift(vec3 p, vec4 d){ float a=fract(uT*(.03+.03*d.z)+d.w); return p+vec3(sin(uT*.4+d.w*40.)*(.6+a*2.),a*a*17.,cos(uT*.3+d.w*30.)*(.6+a*2.)); }
vec3 hue(vec3 p, vec4 d){ float a=fract(uT*(.03+.03*d.z)+d.w); return mix(vec3(1.3,.72,.3),vec3(.6,.5,1.2),a)*sin(a*3.14)*(.35+.65*step(d.x,uLearn)); }`;

export const ml: PlaceFactory = (k) => {
  k.gpu.relief('rock');
  const h = (x: number, z: number) => {
    const dx = x - MIN[0], dz = (z - MIN[2]) * (z > MIN[2] ? 0.62 : 1), d = Math.hypot(dx / 1.2, dz), far = ss(58, 118, d);
    // A bowl with a second, shallower dip: a local minimum.
    const dip = 5.2 * Math.exp(-((x + 21) ** 2 + (z + 27) ** 2) / 95), hill = 5 * Math.exp(-((x - 24) ** 2 + (z + 20) ** 2) / 130);
    return 0.0092 * d * d * (1 - far) + far * 30 + (fbm(x * 0.045 + 3, z * 0.045 + 2, 3) - 0.42) * 7 * ss(3, 26, d) - dip * ss(8, 20, d) + hill + far * (ridged(x * 0.017 + 3, z * 0.017 + 11, 6) - 0.55) * 34;
  };
  const r = rand(29), paths: Path[] = [];
  for (let i = 0; i < 64; i++) {
    const a = r() * 6.283, d = 30 + r() * 24, pts: V3[] = [];
    let x = MIN[0] + Math.cos(a) * d * 1.2, z = MIN[2] + Math.sin(a) * d, vx = 0, vz = 0;
    // Real descent with momentum, step by step.
    for (let s = 0; s < 260; s++) {
      if (s % 2 === 0) pts.push([x, h(x, z) + 0.22, z]);
      const e = 0.5, gx = (h(x + e, z) - h(x - e, z)) / (2 * e), gz = (h(x, z + e) - h(x, z - e)) / (2 * e);
      vx = vx * 0.86 - gx * 0.11;
      vz = vz * 0.86 - gz * 0.11;
      const l = Math.hypot(vx, vz), m = Math.min(1, 0.75 / (l || 1));
      x += vx * m;
      z += vz * m;
      if (l < 0.012) break;
    }
    if (pts.length > 8) paths.push({ pts, width: 0.1 + r() * 0.07, id: r(), at: i < 12 ? 0 : r() * 0.95 });
  }
  const embers: number[] = [];
  for (let i = 0; i < 170; i++) {
    const a = r() * 6.283, d = Math.sqrt(r()) * 7;
    embers.push(MIN[0] + Math.cos(a) * d, 0.4, MIN[2] + Math.sin(a) * d, r(), 0.06 + r() * 0.16, r(), r());
  }
  return {
    light: { sun: norm([0.05, 0.01, -1]), sunC: [0.6, 0.24, 0.34], zenith: [0.004, 0.005, 0.024], middle: [0.016, 0.016, 0.07], horizon: [0.07, 0.05, 0.14], air: [3, 9, 0.0056, 0.54] },
    shot: (t, wide) => ({ eye: [Math.sin(t * 0.04) * 8 + 2, 25 + Math.sin(t * 0.05) * 1.2, 14 - 10 * (0.5 - 0.5 * Math.cos(t * 0.026))], yaw: Math.sin(t * 0.04) * 0.12, pitch: -0.32, fov: wide ? 0.82 : 1, horizon: wide ? 0.2 : 0.2 }),
    sky: skyLayer(k, `${STARFIELD} vec3 heaven(vec3 d, vec3 c){ return c+starfield(d,.6); }`),
    solid: [landLayer(k, land(k, 260, 260, 20, -190, (a) => 50 + 110 * a, h), LOSS)],
    glow: [flowLayer(k, paths, [0.22, 0.055, 0.42, 15], [1.25, 0.66, 0.28], [0.7, 0.6, 1.35], 2), moteLayer(k, embers, EMBER, 12)],
  };
};
