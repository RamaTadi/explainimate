/**
 * Core CS: inside a computer at work. Signals race along the copper of a vast
 * circuit board into the processor, which glows on the horizon like a rising sun.
 */
import { boxLayer, flowLayer, moteLayer, skyLayer, waterLayer, type Path } from '../build';
import { STAY } from '../glsl';
import { norm, rand, type V3 } from '../noise';
import type { PlaceFactory } from '../place';

const CPU_Z = -74, CPU = 15;
// kind 0 chip, 1 heat-sink fin, 2 memory stick, 3 capacitor, 4 processor slab, 5 processor core
const PARTS = `
vec3 surface(vec3 n, vec3 d, float dist){
  float kind=vJ.w; vec3 s=vJ.xyz; vec2 f=abs(n.y)>.5?vL.xz:(abs(n.x)>.5?vL.zy:vL.xy), hs=abs(n.y)>.5?s.xz*.5:vec2((abs(n.x)>.5?s.z:s.x)*.5,s.y);
  float grain=nz(vP*6.), px=fwidth(f.x)+fwidth(f.y);
  vec3 alb=vec3(.020,.024,.030)*(.7+.6*grain), em=vec3(0.);
  float shine=.35;
  if(kind<.5&&n.y>.5){ // printed border and a pin-one dot
    vec2 q=hs-abs(f); float b=min(q.x,q.y); alb+=vec3(.05,.06,.07)*smoothstep(.05+px,.05,abs(b-.28));
    em+=vec3(.2,1.,.75)*smoothstep(.14+px,.10,length(f+hs-.65))*step(.45,vI.w);
  }
  if(kind>.5&&kind<1.5){ alb=vec3(.10,.115,.14); shine=.8; }
  if(kind>1.5&&kind<2.5){ // memory: dark chips on a green stick with a running light
    vec2 c=vec2(fract(f.x*.55)-.5,f.y/s.y-.55); float chip=smoothstep(.02,-.02,max(abs(c.x)-.40,abs(c.y)-.26));
    alb=mix(vec3(.008,.060,.045),vec3(.012,.013,.017),chip);
    float run=pow(.5+.5*sin(f.x*.5-uT*1.1+vI.w*30.),8.); em+=vec3(.15,.95,.80)*smoothstep(.10,.03,abs(f.y/s.y-.95))*(.25+run*1.6);
  }
  if(kind>2.5&&kind<3.5){ alb=vec3(.05,.055,.065); shine=.9; em+=vec3(1.,.55,.2)*step(.5,n.y)*step(.72,vI.w)*(.2+.8*pow(.5+.5*sin(uT*1.4+vI.w*90.),6.)); }
  if(kind>3.5&&kind<4.5){ alb=vec3(.09,.10,.12); shine=1.; float e=min(hs.x-abs(f.x),n.y>.5?hs.y-abs(f.y):f.y); em+=uSunC*(1.6*smoothstep(.35,.0,e)+.15); }
  if(kind>4.5){ vec2 g=abs(fract(f*.9)-.5); float cell=h1(floor(f*.9)+floor(uT*1.5+h1(floor(f*.9))*3.)); em+=uSunC*(1.1+cell*2.2)*(.35+.65*smoothstep(.48,.40,max(g.x,g.y)))+vec3(.9,.5,.25)*.6; }
  float key=max(dot(n,uSun),0.); vec3 r=reflect(d,n); float fr=pow(1.-max(dot(-d,n),0.),3.);
  vec3 c=alb*(uSunC*key*2.2+uMid*(1.2+n.y)*3.+uHor*.8)+air(normalize(vec3(r.x,abs(r.y),r.z)))*shine*mix(.05,.55,fr);
  // Light from the traces catches the feet of everything.
  c+=vec3(.05,.55,.45)*exp(-vP.y*1.6)*(1.-abs(n.y))*.10*(.3+uLearn);
  return c+em;
}`;
const DUST = `vec3 drift(vec3 p, vec4 d){ float a=fract(uT*(.02+.03*d.z)+d.w); return p+vec3(sin(uT*.3+d.w*40.)*.8,a*16.,cos(uT*.2+d.w*30.)*.8); }
vec3 hue(vec3 p, vec4 d){ float a=fract(uT*(.02+.03*d.z)+d.w); return mix(vec3(.2,.9,.8),vec3(1.,.62,.3),d.z)*sin(a*3.14)*step(d.x,uLearn+.1)*.8; }`;

export const coreCs: PlaceFactory = (k) => {
  const r = rand(11), box: number[] = [], paths: Path[] = [], clear: [number, number, number, number][] = [[0, CPU_Z, 24, 24]];
  const put = (x: number, y: number, z: number, w: number, h: number, d: number, kind: number) => box.push(x, y, z, r(), w, h, d, kind);
  put(0, 0, CPU_Z, 34, 0.5, 34, 0);
  put(0, 0.5, CPU_Z, CPU * 1.75, 1.3, CPU * 1.75, 4);
  put(0, 1.8, CPU_Z, CPU * 1.1, 1.2, CPU * 1.1, 4);
  put(0, 3, CPU_Z, CPU * 0.8, 0.5, CPU * 0.8, 5);
  // Banks of memory either side, like a skyline.
  for (const side of [-1, 1]) for (let i = 0; i < 7; i++) put(side * (30 + i * 3.4), 0, CPU_Z + 6 + (i % 2), 0.7, 7.5, 40, 2);
  for (const side of [-1, 1]) clear.push([side * 41, CPU_Z + 6, 15, 23]);
  // Parts stand on a grid and leave lanes free for the traces.
  for (let i = 0; i < 900 && box.length < 620 * 8; i++) {
    const z = 10 - r() * 150, x = Math.round(((r() - 0.5) * (60 - z * 0.9)) / 4) * 4, w = 1.6 + Math.floor(r() * 4) * 1.3, d = 1.6 + Math.floor(r() * 4) * 1.3;
    if (Math.abs(x) < 5.5 + w / 2 && z > CPU_Z) continue;
    if (clear.some(([a, b, c, e]) => Math.abs(a - x) < c + w / 2 && Math.abs(b - z) < e + d / 2)) continue;
    clear.push([x, z, w / 2 + 0.9, d / 2 + 0.9]);
    const t = r();
    if (t < 0.2) {
      put(x, 0, z, w + 1, 0.5, d + 1, 0);
      for (let j = 0; j < 8; j++) put(x - w / 2 + (j + 0.5) * (w / 8), 0.5, z, w / 20, 1.5 + w * 0.35, d, 1);
    } else if (t < 0.42) for (let j = 0; j < 3; j++) put(x + (j - 1) * 1.15, 0, z, 0.72, 1.3 + r() * 1.2, 0.72, 3);
    else put(x, 0, z, w, 0.35 + r() * 0.9, d, 0);
  }
  // Traces run straight, turn by 45 degrees, and all end at the processor.
  for (let i = 0; i < 190; i++) {
    const side = r() < 0.5 ? -1 : 1, lane = (r() - 0.5) * CPU * 1.6, z0 = 14 - r() * 60, x0 = side * (2 + Math.pow(r(), 1.5) * 46), y = 0.05;
    const pts: V3[] = [], from = i % 3 === 0 ? CPU_Z - 60 : z0, toward = from > CPU_Z ? -1 : 1, end = CPU_Z - toward * CPU * 0.9;
    const jog = Math.abs(x0 - lane), turn = end - toward * (jog + 3 + r() * Math.max(0, Math.abs(end - from) - jog - 6));
    const dense = (a: V3, b: V3) => { for (let j = 0; j < 10; j++) pts.push([a[0] + ((b[0] - a[0]) * j) / 10, y, a[2] + ((b[2] - a[2]) * j) / 10]); };
    const a: V3 = [x0, y, toward < 0 ? Math.max(from, turn + 2) : Math.min(from, turn - 2)], b: V3 = [x0, y, turn], c: V3 = [lane, y, turn + toward * jog], e: V3 = [lane, y, end];
    dense(a, b); dense(b, c); dense(c, e);
    pts.push(e);
    paths.push({ pts, width: 0.09, id: r(), at: i < 24 ? 0 : r() * 0.95 });
  }
  // What the processor sends back up: thin columns of light.
  for (let i = 0; i < 26; i++) {
    const x = (r() - 0.5) * CPU * 0.8, z = CPU_Z + (r() - 0.5) * CPU * 0.8, top = 14 + r() * 26;
    paths.push({ pts: Array.from({ length: 6 }, (_, j): V3 => [x, 3.5 + (top * j) / 5, z]), width: 0.07, id: r(), at: r() * 0.9 });
  }
  const dust: number[] = [];
  for (let i = 0; i < 260; i++) dust.push((r() - 0.5) * 90, 0.5 + r() * 3, 8 - r() * 110, r(), 0.05 + r() * 0.13, r(), r());
  return {
    light: { sun: norm([0, 0.06, -1]), sunC: [1.35, 0.6, 0.25], zenith: [0.003, 0.008, 0.018], middle: [0.008, 0.032, 0.05], horizon: [0.03, 0.085, 0.105], air: [9, 60, 0.0062, 0.5] },
    shot: (t, wide) => ({ eye: [Math.sin(t * 0.04) * 4, 6.2 + Math.sin(t * 0.055) * 0.8, 16 - 22 * (0.5 - 0.5 * Math.cos(t * 0.024))], yaw: -Math.sin(t * 0.04) * 0.05, pitch: -0.1, fov: wide ? 0.82 : 1, horizon: wide ? 0.5 : 0.5 }),
    // The far wall of the case: rows of faint status lights.
    sky: skyLayer(k, `vec3 heaven(vec3 d, vec3 c){
      vec2 u=vec2(atan(d.x,-d.z)*46.,d.y*52.), i=floor(u), f=fract(u)-.5; float b=pow(h1(i),14.), on=.4+.6*step(.35,fract(h1(i+3.)*7.+uT*.12));
      float m=smoothstep(.02,.10,d.y)*smoothstep(.55,.2,d.y); return c+mix(vec3(.1,.8,.7),vec3(1.,.5,.2),step(.8,h1(i+9.)))*smoothstep(.22,.05,max(abs(f.x)*.6,abs(f.y)*1.6))*b*on*m*.55; }`),
    solid: [boxLayer(k, box, PARTS, STAY)],
    water: waterLayer(k, [0.0012, 0.004, 3, 0.2], [0.002, 0.008, 0.01], `vec3 over(vec3 c, vec3 p, float dist){
      // Unused copper: faint etched lines on the board.
      vec2 g=abs(fract(p.xz*.5)-.5); float w=fwidth(p.x*.5)+fwidth(p.z*.5), l=smoothstep(.02+w,.02,min(g.x,g.y))*step(.45,h1(floor(p.xz*.125)));
      return c+vec3(.006,.045,.038)*l*uFade/(1.+dist*.03); }`),
    glow: [flowLayer(k, paths, [0.42, 0.045, 0.34, 16], [0.06, 0.95, 0.8], [1.3, 0.62, 0.22], 1.5), moteLayer(k, dust, DUST, 10)],
  };
};
