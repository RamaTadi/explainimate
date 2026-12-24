/** Home: a mountain lake at night. Nine subjects are nine constellations; every concept learned lights a star. */
import { PINE, forest, land, landLayer, skyLayer, starLayer, treeLayer, waterLayer } from '../build';
import { STARFIELD, lowMist } from '../glsl';
import { fbm, norm, rand, ridged, ss, type V3 } from '../noise';
import type { PlaceFactory } from '../place';

export const SNOW = `
vec3 surface(vec3 n, vec3 d, float dist){
  vec3 g; float a=relief(uRock,vP*.085,n,g), fine=1./(1.+dist*.012); vec3 g2; float a2=relief(uRock,vP*.31+.37,n,g2);
  n=normalize(n-(g*1.5+g2*.8*fine)*fine); a=a*.65+a2*.35;
  float snow=smoothstep(.42,.70,n.y+a*.25)*smoothstep(3.2,8.5,vP.y+a*5.);
  vec3 alb=mix(vec3(.035,.042,.06)*(0.6+a), vec3(.62,.70,.86), snow), moon=normalize(vec3(-.55,.62,.42));
  return alb*(vec3(.13,.19,.36)*max(dot(n,moon),0.)*1.7+vec3(.022,.034,.075)*(.6+.4*n.y)+uSunC*pow(max(dot(n,uSun)*.5+.5,0.),4.)*.13);
}`;
export const NIGHT_PINES = `
vec3 surface(vec3 n, vec3 d, float dist){
  vec3 alb=mix(vec3(.018,.030,.034),vec3(.40,.48,.62),smoothstep(.45,.85,n.y)*(.25+.6*vE.x));
  return alb*(.25+.75*vE.y)*(vec3(.13,.19,.36)*max(dot(n,normalize(vec3(-.55,.62,.42))),0.)*1.7+vec3(.022,.034,.075)+uSunC*pow(max(dot(n,uSun)*.5+.5,0.),4.)*.14);
}`;
/** A tilted galaxy with bright cloud and dark dust lanes; it brightens as more is learned. */
export const GALAXY = `${STARFIELD}
vec3 heaven(vec3 d, vec3 c){
  vec3 bn=normalize(vec3(.78,.42,.34)); float q=dot(d,bn);
  vec3 e=normalize(cross(bn,vec3(0,1,0))); vec2 g=vec2(atan(dot(d,cross(bn,e)),dot(d,e))*3., q*5.);
  float cl=fbm(g*2.3+3.), du=fbm(g*4.6+vec2(9.,cl*2.)), core=exp(-q*q*26.), wide=exp(-q*q*7.);
  vec3 mw=vec3(.30,.40,.78)*wide*cl*.26+vec3(.95,.72,.80)*core*pow(cl,2.)*.85;
  mw*=1.-smoothstep(.42,.66,du)*core*.85;
  return c+mw*smoothstep(.02,.3,d.y)*mix(.36,.80,uLearn)+starfield(d,wide);
}`;
const VLINE = `#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in vec2 aN; uniform mat4 uVP; uniform float uFlip,uLearn; uniform vec3 uEye; out float vA;
void main(){ vec3 q=vec3(aP.x,aP.y*uFlip,aP.z)*150.+uEye*vec3(1.,uFlip>0.?1.:0.,1.); gl_Position=uVP*vec4(q,1.); gl_Position.z=gl_Position.w*.99998; vA=mix(.42,1.,smoothstep(aN.x-.01,aN.x+.03,uLearn))*aN.y; }`;
const FLINE = `#version 300 es
precision highp float; in float vA; uniform float uFade; out vec4 o; void main(){ o=vec4(vec3(.50,.66,1.)*vA*vA*.8*uFade,1.); }`;

/** Concepts per subject. Only the number of stars depends on it. */
const COUNTS = [151, 150, 175, 182, 160, 174, 151, 171, 168];
const AZ = [-0.12, 0.42, -0.62, 0.16, 0.78, -0.98, -0.38, 1.14, -1.38], EL = [0.62, 0.44, 0.4, 0.27, 0.72, 0.66, 0.86, 0.38, 0.36];

export const home: PlaceFactory = (k) => {
  k.gpu.relief('rock');
  const h = (x: number, z: number) => {
    const shore = 15 + 7 * Math.sin(z * 0.045 + 1) + 5 * fbm(z * 0.08, 3, 2), back = ss(-88, -128, z), m = Math.max(ss(shore, shore + 34, Math.abs(x)), back);
    return -1.4 + m * (2.6 + ridged(x * 0.021 + 4, z * 0.021 + 2, 7) * 27 * (0.55 + 0.45 * back)) + ss(shore - 4, shore + 5, Math.abs(x)) * fbm(x * 0.2, z * 0.2, 4) * 2.6;
  };
  const q = rand(77), spots: number[] = [];
  for (let i = 0; i < 30000 && spots.length < 2600 * 4; i++) {
    const z = 2 - Math.pow(q(), 1.3) * 120, x = (q() - 0.5) * (70 - z), y = h(x, z);
    if (y > 0.25 && y < 9 && h(x + 0.6, z) - y < 0.75 && y - h(x - 0.6, z) < 0.75 && fbm(x * 0.12, z * 0.12, 3) > 0.4 + y * 0.022 && Math.hypot(x, z) > 9) spots.push(x, y - 0.12, z, 1.1 + q() * 1.5);
  }

  // Each concept is one star; the nine linked bright ones give a subject its shape.
  const r = rand(23), stars: number[] = [], lines: number[] = [];
  COUNTS.forEach((n, c) => {
    const at = ([a, b]: [number, number]): V3 => {
      const u = AZ[c]! + a / Math.cos(EL[c]!), e = EL[c]! + b;
      return [Math.sin(u) * Math.cos(e), Math.sin(e), -Math.cos(u) * Math.cos(e)];
    };
    const nodes: [number, number][] = [];
    for (let i = 0; i < 9; i++) {
      let best: [number, number] = [0, 0], bs = -1;
      for (let j = 0; j < 12; j++) {
        const p: [number, number] = [(r() - 0.5) * 0.44, (r() - 0.5) * 0.25], d = Math.min(9, ...nodes.map((m) => Math.hypot(m[0] - p[0], m[1] - p[1])));
        if (d > bs) [bs, best] = [d, p];
      }
      nodes.push(best);
    }
    const linked = [0];
    while (linked.length < 9) {
      let near = [9, 0, 0] as [number, number, number];
      for (const i of linked) nodes.forEach((m, j) => {
        const d = Math.hypot(m[0] - nodes[i]![0], m[1] - nodes[i]![1]);
        if (!linked.includes(j) && d < near[0]) near = [d, i, j];
      });
      linked.push(near[2]);
      const on = (linked.length - 1) / 10;
      lines.push(...at(nodes[near[1]]!), on, 1, ...at(nodes[near[2]]!), on, 1);
    }
    linked.forEach((j, i) => stars.push(...at(nodes[j]!), i / 10, 0.75 + r() * 0.25, r(), r()));
    for (let i = 9; i < n; i++) {
      const m = nodes[Math.floor(r() * 9)]!, a = r() * 6.28, d = Math.pow(r(), 0.7) * 0.17;
      stars.push(...at([m[0] + Math.cos(a) * d, m[1] + Math.sin(a) * d * 0.7]), r(), Math.pow(r(), 5) * 0.4, r(), r());
    }
  });
  const mist = lowMist(0.55);
  return {
    light: { sun: norm([0.16, -0.035, -1]), sunC: [1, 0.42, 0.2], zenith: [0.004, 0.009, 0.032], middle: [0.012, 0.034, 0.1], horizon: [0.06, 0.08, 0.17], air: [3, 8, 0.0064, 0.46] },
    shot: (t, wide) => ({ eye: [Math.sin(t * 0.045) * 2.2, 2.1 + Math.sin(t * 0.07) * 0.25, 4 - 16 * (0.5 - 0.5 * Math.cos(t * 0.021))], yaw: Math.sin(t * 0.033) * 0.075, pitch: 0, fov: wide ? 0.86 : 1.02, horizon: wide ? 0.7 : 0.72 }),
    sky: skyLayer(k, GALAXY),
    solid: [landLayer(k, land(k, 230, 200, 8, -190, (a) => 46 + 130 * a, h), SNOW, mist), treeLayer(k, forest(k, PINE, 6, spots), NIGHT_PINES, mist)],
    water: waterLayer(k, [0.01, 0.03, 1, 0.34], [0.004, 0.01, 0.022]),
    glow: [{ prog: k.program(VLINE, FLINE), mesh: k.mesh(lines, [3, 2], { mode: 'lines' }) }, starLayer(k, stars)],
  };
};
