/** Concepts: the whole world of subjects from orbit. Nine cities of light, one per subject and linked, with the sun about to rise. */
import { flowLayer, skyLayer, starLayer, moteLayer, type Path } from '../build';
import { STARFIELD } from '../glsl';
import { norm, rand, type V3 } from '../noise';
import type { PlaceFactory } from '../place';

const R = 100, C: V3 = [0, -108, -62];
const GLOBE = `${STARFIELD}
const vec3 PC=vec3(${C.map((x) => x.toFixed(1)).join(',')}); const float PR=${R.toFixed(1)};
vec3 heaven(vec3 d, vec3 c){
  vec3 L=normalize(uSun), oc=uEye-PC; float b=dot(oc,d), cc=dot(oc,oc)-PR*PR, disc=b*b-cc;
  c=vec3(.0012,.002,.006)+starfield(vec3(d.x,abs(d.y)+.3,d.z),.9)*1.2;
  float close=sqrt(max(dot(oc,oc)-b*b,0.))-PR, sunward=pow(max(dot(normalize(oc+d*max(-b,0.)),normalize(vec3(L.x,.35,L.z))),0.),2.), near=pow(max(dot(d,L),0.),14.);
  // Air at the edge of the planet, burning where the sun is close.
  if(close>0.||b>0.) c+=(vec3(.10,.34,1.)*exp(-max(close,0.)*.62)*(.35+sunward*.9)+vec3(1.7,.72,.26)*exp(-max(close,0.)*1.15)*near*2.2+vec3(1.6,.9,.45)*pow(max(dot(d,L),0.),900.)*3.+vec3(1.3,.6,.25)*pow(max(dot(d,L),0.),180.)*.55);
  if(disc>0.&&b<0.){
    float t=-b-sqrt(disc); vec3 p=uEye+d*t, n=(p-PC)/PR; float a=uT*.006; vec3 m=vec3(n.x*cos(a)-n.y*sin(a),n.x*sin(a)+n.y*cos(a),n.z);
    vec2 u=vec2(atan(m.x,m.y),asin(clamp(m.z,-1.,1.)))*4.2; float land=smoothstep(.47,.53,fbm(u*1.15+vec2(2.3,7.1))), day=dot(n,L), rim=pow(1.-max(dot(-d,n),0.),3.5);
    float town=fbm(u*5.+3.), grid=0.; 
    for(int k=0;k<2;k++){ vec2 g=u*(k==0?46.:92.), i=floor(g); vec2 o2=vec2(h1(i),h1(i+4.))-.5; grid+=smoothstep(.34,.04,length(fract(g)-.5-o2*.5))*step(k==0?.86:.74,h1(i+9.)+town*.42-.1)*(k==0?1.2:.6); }
    float cloud=smoothstep(.50,.78,fbm(u*2.3+vec2(uT*.004,1.))*.7+fbm(u*6.)*.35);
    vec3 s=mix(vec3(.004,.012,.030),vec3(.010,.017,.022),land);
    s+=vec3(1.,.60,.26)*grid*land*smoothstep(.40,.66,town)*(.35+uLearn)*1.25*(1.-cloud*.7)+vec3(1.,.5,.2)*land*smoothstep(.45,.75,town)*.05;
    s=mix(s,vec3(.05,.075,.12),cloud*.32);
    // First light along the far edge.
    float dawn=smoothstep(-.16,.20,day); s+=(mix(vec3(.02,.06,.10),vec3(.09,.13,.07),land)+cloud*vec3(.7,.5,.42))*vec3(1.4,.75,.45)*dawn;
    vec3 rimc=mix(vec3(.10,.36,1.),vec3(1.5,.68,.28),near*.8); c=s+rimc*rim*(.55+1.1*sunward);
  }
  return c;
}`;
const HUB = `vec3 drift(vec3 p, vec4 d){ return p; }
vec3 hue(vec3 p, vec4 d){ return mix(vec3(1.3,.72,.32),vec3(.6,.85,1.3),d.z)*(.75+.25*sin(uT*1.1+d.w*20.)); }`;
export const orbit: PlaceFactory = (k) => {
  const on = (a: number, b: number, up = 0): V3 => {
    // a: across, b: towards the horizon, both in radians from the nearest point.
    const n = norm([Math.sin(a), Math.cos(a) * Math.cos(b), -Math.sin(b)]), q = R + up;
    return [C[0] + n[0] * q, C[1] + n[1] * q, C[2] + n[2] * q];
  };
  const HUBS: [number, number][] = [[-0.1, -0.12], [0.16, -0.05], [-0.27, 0.0], [0.03, 0.09], [0.32, 0.1], [-0.15, 0.19], [0.18, 0.24], [-0.42, 0.16], [-0.02, 0.32]];
  const r = rand(47), paths: Path[] = [], hubs: number[] = [], stars: number[] = [];
  HUBS.forEach(([a, b]) => hubs.push(...on(a, b, 0.4), 0, 0.5, r(), r()));
  HUBS.forEach((p, i) => HUBS.forEach((q, j) => {
    const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (i >= j || d > 0.4) return;
    const line = Array.from({ length: 31 }, (_, m) => { const t = m / 30; return on(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, 0.4 + Math.sin(t * Math.PI) * d * 17); });
    paths.push({ pts: line, width: 0.07, id: r(), at: 0 }, { pts: [...line].reverse(), width: 0.07, id: r(), at: 0 });
  }));
  for (let i = 0; i < 30; i++) stars.push(...norm([(r() - 0.5) * 2.2, 0.15 + r(), -1]), 0, r() * 0.35, r(), r());
  return {
    light: { sun: norm([0.2, -0.205, -1]), sunC: [1, 0.6, 0.3], zenith: [0, 0, 0], middle: [0, 0, 0], horizon: [0, 0, 0], air: [6, 400, 0.0012, 0.56] },
    shot: (t, wide) => ({ eye: [Math.sin(t * 0.035) * 5, 14 + Math.sin(t * 0.045) * 1.2, 24], yaw: 0.06 + Math.sin(t * 0.035) * 0.08, pitch: -0.12, fov: wide ? 0.84 : 1, horizon: wide ? 0.42 : 0.42 }),
    sky: skyLayer(k, GLOBE),
    solid: [],
    glow: [starLayer(k, stars), flowLayer(k, paths, [0.34, 0.05, 0.22, 12], [0.35, 0.75, 1.25], [1.25, 0.72, 0.34], 1.8), moteLayer(k, hubs, HUB, 34)],
    vals: () => ({ uLearn: 1 }),
  };
};
