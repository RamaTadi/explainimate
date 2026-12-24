/** System Design: a city at night. Requests flow between the towers like traffic; windows light as you learn. */
import { boxLayer, flowLayer, skyLayer, waterLayer, type Path } from '../build';
import { STARFIELD, STAY } from '../glsl';
import { norm, rand, vn, type V3 } from '../noise';
import type { PlaceFactory } from '../place';

const BLOCK = 11, STREET = 4.4;
const TOWER = `
vec3 surface(vec3 n, vec3 d, float dist){
  vec3 s=vJ.xyz; float seed=vI.w; vec3 r=reflect(d,n); float fr=pow(1.-max(dot(-d,n),0.),3.);
  vec3 c=vec3(.016,.020,.032)*(1.+max(dot(n,uSun),0.)*3.)+air(normalize(vec3(r.x,abs(r.y),r.z)))*mix(.05,.5,fr);
  if(abs(n.y)<.5){
    float along=abs(n.x)>.5?vL.z:vL.x; vec2 cell=vec2(.40,.58), u=vec2(along,vL.y)/cell, i=floor(u), f=fract(u)-.5, w=fwidth(u);
    float near=smoothstep(1.1,.35,max(w.x,w.y)), h=h1(i+seed*91.+n.xz*7.), row=h1(vec2(i.y,seed*37.));
    float share=mix(.05,.38,smoothstep(0.,1.,uLearn*1.25-seed*.25))*(.5+row), on=step(h,share);
    float pane=smoothstep(.38+w.x,.38,abs(f.x))*smoothstep(.32+w.y,.32,abs(f.y));
    vec3 warm=mix(vec3(1.,.56,.24),vec3(1.,.80,.52),h1(i+5.)), cool=vec3(.42,.72,1.), tint=mix(warm,cool,step(.74,fract(seed*7.7+row*.3)));
    float blink=1.-.6*step(.985,h1(i+floor(uT*.5+h*9.)));
    c+=tint*mix(share*.42,on*pane*(.25+pow(h1(i+2.),2.)*1.5)*blink,near)*step(vL.y,s.y-.5);
    // Edge lines on the tallest towers.
    float e=(abs(n.x)>.5?s.z:s.x)*.5-abs(along); c+=mix(vec3(.2,.7,1.),vec3(1.,.4,.55),step(.5,fract(seed*5.)))*smoothstep(.16,.04,e)*step(22.,s.y)*(.25+.75*uLearn);
  } else c+=vec3(1.,.12,.08)*smoothstep(.5,.2,length(vL.xz))*step(20.,s.y)*(.5+.5*sin(uT*2.+seed*30.));
  // Streets throw their light up the walls.
  return c+vec3(1.,.46,.20)*exp(-vP.y*.42)*.16*(1.-abs(n.y));
}`;

export const systemDesign: PlaceFactory = (k) => {
  const r = rand(17), box: number[] = [], paths: Path[] = [], tops: V3[] = [];
  for (let bx = -11; bx <= 11; bx++)
    for (let bz = 0; bz < 19; bz++) {
      const x0 = (bx + 0.5) * BLOCK, z0 = 4 - bz * BLOCK, dist = Math.hypot(bx * 0.75, bz - 8.5), centre = Math.exp(-dist * dist * 0.035);
      if (bz === 0) continue;
      const park = vn(bx * 0.9 + 40, bz * 0.9) > 0.86 && bz > 2;
      for (let i = 0; i < 4 && !park; i++) {
        const w = (BLOCK - STREET) / 2, x = x0 + (i % 2 ? 1 : -1) * w * 0.52, z = z0 + (i > 1 ? 1 : -1) * w * 0.52, h = 1.8 + r() * 3.4 + centre * (4 + Math.pow(r(), 2.4) * 30) + (r() > 0.97 ? 8 : 0);
        const seed = r(), a = w * (0.78 + r() * 0.2);
        box.push(x, 0, z, seed, a, h, a, 0);
        if (h > 13) box.push(x, h, z, seed, a * 0.68, h * 0.16, a * 0.68, 0);
        if (h > 25) box.push(x, h * 1.16, z, seed, 0.16, h * 0.22, 0.16, 0);
        if (h > 11) tops.push([x, h * (h > 13 ? 1.16 : 1) + 0.2, z]);
      }
    }
  const line = (a: V3, b: V3, n: number): V3[] => Array.from({ length: n + 1 }, (_, i): V3 => [a[0] + ((b[0] - a[0]) * i) / n, a[1], a[2] + ((b[2] - a[2]) * i) / n]);
  const near = 8, far = -210, cars: Path[] = [], tails: Path[] = [];
  for (let i = -11; i <= 11; i++) for (const lane of [0.55, 1.15]) {
    cars.push({ pts: line([i * BLOCK - lane, 0.22, far], [i * BLOCK - lane, 0.22, near], 30), width: 0.12, id: r(), at: 0 });
    tails.push({ pts: line([i * BLOCK + lane, 0.22, near], [i * BLOCK + lane, 0.22, far], 30), width: 0.12, id: r(), at: 0 });
  }
  for (let j = 0; j < 18; j++) for (const lane of [0.55, 1.15]) {
    const z = 4 - (j + 0.5) * BLOCK;
    cars.push({ pts: line([-125, 0.22, z - lane], [125, 0.22, z - lane], 30), width: 0.12, id: r(), at: 0 });
    tails.push({ pts: line([125, 0.22, z + lane], [-125, 0.22, z + lane], 30), width: 0.12, id: r(), at: 0 });
  }
  // Requests between services: arcs from roof to roof.
  for (let i = 0; i < 90; i++) {
    const a = tops[Math.floor(r() * tops.length)]!, b = tops[Math.floor(r() * tops.length)]!, d = Math.hypot(a[0] - b[0], a[2] - b[2]);
    if (d < 9 || d > 62) continue;
    paths.push({ pts: Array.from({ length: 25 }, (_, j): V3 => { const q = j / 24; return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q + Math.sin(q * Math.PI) * d * 0.26, a[2] + (b[2] - a[2]) * q]; }), width: 0.1, id: r(), at: paths.length < 8 ? 0 : r() * 0.95 });
  }
  const road: [number, number, number, number] = [0.05, 0.16, 0.55, 5];
  return {
    light: { sun: norm([-0.3, 0.015, -1]), sunC: [0.75, 0.3, 0.24], zenith: [0.003, 0.006, 0.022], middle: [0.012, 0.022, 0.07], horizon: [0.04, 0.055, 0.13], air: [4, 12, 0.0052, 0.52] },
    shot: (t, wide) => ({ eye: [Math.sin(t * 0.035) * 9, 27 + Math.sin(t * 0.05) * 1.6, 20 - 26 * (0.5 - 0.5 * Math.cos(t * 0.022))], yaw: 0.05 + Math.sin(t * 0.035) * 0.1, pitch: -0.24, fov: wide ? 0.84 : 1.02, horizon: wide ? 0.34 : 0.4 }),
    sky: skyLayer(k, `${STARFIELD} vec3 heaven(vec3 d, vec3 c){ return c+starfield(d,.1)*.6; }`),
    solid: [boxLayer(k, box, TOWER, STAY)],
    water: waterLayer(k, [0.004, 0.03, 2, 0.16], [0.003, 0.004, 0.008], `vec3 over(vec3 c, vec3 p, float dist){ vec2 g=abs(fract(vec2(p.x,p.z-4.)/11.)-.0); g=min(g,1.-g)*11.; float s=smoothstep(2.6,.4,min(g.x,abs(g.y-5.5))); return c+vec3(.20,.085,.035)*s*uFade*.32; }`),
    glow: [
      flowLayer(k, cars, road, [1.1, 0.86, 0.6], [1.0, 0.78, 0.5], 1.1), flowLayer(k, tails, road, [1.1, 0.16, 0.08], [1.0, 0.24, 0.08], 1),
      flowLayer(k, paths, [0.75, 0.03, 0.24, 14], [0.2, 0.75, 1.1], [0.75, 0.5, 1.2], 1.6),
    ],
  };
};
