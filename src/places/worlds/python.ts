/** Python: a green valley with a river that winds and has scales like its namesake. It glows as far as you have learned. */
import { CROWN, forest, land, landLayer, moteLayer, skyLayer, treeLayer } from '../build';
import { CLOUDS, HEAD, lowMist } from '../glsl';
import { fbm, mix, norm, rand, ridged, ss, vn } from '../noise';
import type { PlaceFactory } from '../place';

const riverX = (z: number) => 9 * Math.sin(z * 0.055) + 5 * Math.sin(z * 0.023 + 1);
const BANK = `uniform vec4 uGlow; // where the light ends (z), brightness
float rx(float z){ return 9.*sin(z*.055)+5.*sin(z*.023+1.); }
vec3 bank(vec3 alb){ return vec3(.06,1.0,.55)*exp(-abs(vP.x-rx(vP.z))*.26)*uGlow.y*smoothstep(uGlow.x-10.,uGlow.x+5.,vP.z)*(.055+alb*4.5)*exp(-vP.y*.16); }`;
// Forest canopy: rounded crowns on every slope, darkness between them, bare rock on cliffs.
const CANOPY = `${BANK}
vec3 surface(vec3 n, vec3 d, float dist){
  vec3 gr,gc,gk; float fine=1./(1.+dist*.010), a=relief(uLeaf,vP*.080,n,gr), b=relief(uLeaf,vP*.21+.3,n,gc), k=relief(uRock,vP*.07,n,gk), g=fbm(vP.xz*.07);
  float cliff=smoothstep(.50,.30,n.y+k*.16-.06); vec3 nn=normalize(n-(mix(gr*2.1+gc*1.2,gk*1.9,cliff))*fine);
  vec3 leaf=mix(vec3(.012,.070,.050),vec3(.085,.170,.040),smoothstep(.3,.75,g*.8+.35*b))*(.10+1.5*a*a*(.45+.75*b));
  vec3 alb=mix(leaf,vec3(.105,.115,.105)*(.35+k),cliff*.75);
  float sun=max(dot(nn,uSun),0.), wrap=max(dot(nn,uSun)*.5+.5,0.);
  vec3 c=alb*(uSunC*sun*1.5+uSunC*wrap*wrap*.08+uMid*(.5+.5*nn.y)*2.6);
  // Sunlight leaking through leaf edges when looking towards the sun.
  return c+leaf*uSunC*pow(max(dot(d,uSun),0.),4.)*b*1.6*(1.-cliff)+bank(alb);
}`;
const TREES = `${BANK}
vec3 surface(vec3 n, vec3 d, float dist){
  float lf=nz(vP*9.)*.6+nz(vP*21.)*.4; n=normalize(n+(vec3(nz(vP*11.+3.),nz(vP*11.+9.),nz(vP*11.+17.))-.5)*1.5);
  vec3 leaf=mix(vec3(.022,.095,.046),vec3(.095,.165,.036),vE.x)*(.45+1.2*lf);
  return leaf*(.25+.75*vE.y)*(uSunC*max(dot(n,uSun),0.)*1.7+uSunC*pow(max(dot(n,uSun)*.5+.5,0.),2.)*.10+uMid*(.5+.5*n.y)*3.0)+leaf*uSunC*pow(max(dot(d,uSun),0.),4.)*pow(1.-abs(dot(d,n)),2.)*1.6+bank(leaf);
}`;
const VRIVER = `#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in vec2 aN; uniform mat4 uVP; out vec3 vP; out vec2 vS; void main(){ vP=aP; vS=aN; gl_Position=uVP*vec4(aP,1.); }`;
const FRIVER = `${HEAD}
in vec3 vP; in vec2 vS; uniform vec4 uGlow;
void main(){
  vec3 v=vP-uEye; float dist=length(v); vec3 d=v/dist;
  float e=.15; vec2 m=vec2(0.,uT*.55);
  float a=n2(vP.xz*1.4+m); vec2 g=vec2(a-n2(vP.xz*1.4+m+vec2(e,0.)),a-n2(vP.xz*1.4+m+vec2(0.,e)));
  vec3 n=normalize(vec3(g.x*.55,1.,g.y*.55)), r=reflect(d,n); r.y=abs(r.y);
  vec3 c=air(normalize(r))*mix(.25,1.,pow(1.-max(dot(-d,n),0.),4.))*.9;
  // Scales of light sliding downstream, brighter in the middle of the body.
  float s=vS.y+uT*.45; vec2 q=vec2(vS.x*4.1,s*.62), k=fract(vec2(q.x+q.y,q.x-q.y))-.5;
  float edge=max(abs(k.x),abs(k.y)), scale=.50+.62*smoothstep(-.75,.7,k.x-k.y)+.22*smoothstep(.36,.47,edge)*step(0.,k.x-k.y);
  float far=smoothstep(60.,14.,dist), body=1.-pow(abs(vS.x),3.), pulse=pow(.5+.5*sin(vS.y*.16+uT*.55),6.), lit=smoothstep(uGlow.x-7.,uGlow.x+4.,vP.z);
  vec3 em=mix(vec3(.01,.62,.40),vec3(.55,1.25,.50),pulse*.7+.10*a);
  c+=em*lit*body*(mix(.62,scale*.78,far)+pulse*.55)*uGlow.y;
  // The front of the light, where the learner is now.
  c+=vec3(1.,.86,.45)*exp(-pow((vP.z-uGlow.x)*.42,2.))*body*1.5*uGlow.y;
  c=mix(c,skyBehind(d),hazeAt(dist)*(1.-.35*lit));
  o=vec4(tone(c),smoothstep(1.,.80,abs(vS.x)));
}`;
const FIREFLY = `vec3 drift(vec3 p, vec4 d){ return p+vec3(sin(uT*.5+d.w*30.)*.9,sin(uT*.7+d.w*50.)*.5,cos(uT*.4+d.w*20.)*.9); }
vec3 hue(vec3 p, vec4 d){ return vec3(.95,.92,.45)*pow(.5+.5*sin(uT*(.8+d.z)+d.w*60.),3.)*smoothstep(70.,25.,distance(p,uEye)); }`;

export const python: PlaceFactory = (k) => {
  k.gpu.relief('rock');
  k.gpu.relief('leaf');
  const h = (x: number, z: number) => {
    const d = Math.abs(x - riverX(z)), tower = Math.pow(ss(0.42, 0.92, vn(x * 0.075 + 3, z * 0.075 + 8)), 0.8);
    return -0.9 + ss(2.4, 6.5, d) * (1.5 + fbm(x * 0.16, z * 0.16, 4) * 3.2) + ss(7, 30, d) * (tower * (17 + 9 * vn(x * 0.03, z * 0.03)) + ridged(x * 0.05, z * 0.05, 5) * 7);
  };
  const q = rand(41), spots: number[] = [];
  for (let i = 0; i < 60000 && spots.length < 9000 * 4; i++) {
    const z = 16 - Math.pow(q(), 1.15) * 95, x = riverX(z) + (q() - 0.5) * (46 - z * 0.6), y = h(x, z), e = Math.abs(h(x + 0.7, z) - y) + Math.abs(h(x, z + 0.7) - y), d = x - riverX(z);
    if (Math.abs(d) > 3.6 && y > 0.15 && y < 10 && e < 1.9 && q() > (y - 3) / 7 && fbm(x * 0.09, z * 0.09, 3) > 0.3 + y * 0.012 && Math.hypot(d, z - 20) > 6) spots.push(x, y - 0.12, z, (0.35 + q() * q() * 0.75) * (1 - y * 0.045));
  }
  const v: number[] = [], ix: number[] = [], N = 420, M = 6;
  for (let i = 0, s = 0; i <= N; i++) {
    const z = mix(26, -205, i / N), dx = (riverX(z - 0.1) - riverX(z + 0.1)) / 0.2, l = Math.hypot(dx, 1);
    if (i) s += (231 / N) * l;
    for (let j = 0; j <= M; j++) {
      const a = (j / M) * 2 - 1, c = i * (M + 1) + j;
      v.push(riverX(z) + (a * 3.3) / l, 0, z + (a * 3.3 * dx) / l, a, s);
      if (i < N && j < M) ix.push(c, c + 1, c + M + 1, c + 1, c + M + 2, c + M + 1);
    }
  }
  const r = rand(5), flies: number[] = [];
  for (let i = 0; i < 150; i++) {
    const z = 14 - r() * 80;
    flies.push(riverX(z) + (r() - 0.5) * 22, 1 + r() * 4.5, z, r(), 0.06 + r() * 0.09, r(), r());
  }
  const mist = lowMist(0.23);
  return {
    light: { sun: norm([0.2, 0.085, -1]), sunC: [1.75, 0.78, 0.27], zenith: [0.006, 0.03, 0.062], middle: [0.022, 0.095, 0.125], horizon: [0.085, 0.19, 0.185], air: [13, 26, 0.0074, 0.5] },
    shot(t, wide) {
      const z = 20 - 34 * (0.5 - 0.5 * Math.cos(t * 0.028));
      return { eye: [riverX(z) * 0.35 + Math.sin(t * 0.05) * 1.4 - 1, 12.5 + Math.sin(t * 0.06) * 0.7, z], yaw: 0.05 + Math.sin(t * 0.037) * 0.05, pitch: -0.16, fov: wide ? 0.8 : 0.98, horizon: wide ? 0.43 : 0.47 };
    },
    sky: skyLayer(k, `${CLOUDS} vec3 heaven(vec3 d, vec3 c){ return clouds(d,c,.6)+uSunC*smoothstep(.99935,.9996,dot(d,uSun))*3.; }`),
    solid: [landLayer(k, land(k, 260, 270, 26, -210, (a) => 38 + 105 * a, h), CANOPY, mist), treeLayer(k, forest(k, CROWN, 7, spots, true), TREES, mist)],
    sheer: { prog: k.program(VRIVER, FRIVER), mesh: k.mesh(v, [3, 2], { index: ix }) },
    glow: [moteLayer(k, flies, FIREFLY)],
    vals: (_, learned) => ({ uGlow: [learned < 0.004 ? 60 : mix(8, -120, Math.pow(learned, 0.9)), Math.min(1, learned * 60), 0, 0] }),
  };
};
