/** SQL: terraced fields at first light. Every terrace is a row, planted in columns; rows light from the bottom up. */
import { land, landLayer, moteLayer, skyLayer } from '../build';
import { CLOUDS, lowMist } from '../glsl';
import { fbm, norm, rand, ss, vn } from '../noise';
import type { PlaceFactory } from '../place';

const STEP = 1.35;
const FIELD = `
vec3 surface(vec3 n, vec3 d, float dist){
  float q=vE/${STEP.toFixed(2)}, i=floor(q), f=q-i, w=fwidth(q), wall=smoothstep(.72-w,.72+w,f)*(1.-smoothstep(.985,1.,f));
  vec2 out2=normalize(n.xz+1e-5);
  vec3 g; float a=relief(uRock,vP*.16,vec3(0.,1.,0.),g);
  float lip=smoothstep(.09+w,.03,abs(f-.05)), wild=smoothstep(13.5,17.,vE), id=h1(vec2(i,3.)), lit=smoothstep(0.,1.,(uLearn*13.-i)+.35);
  // Flooded treads mirror the sky, with rows of young rice standing in columns.
  vec2 ripple=vec2(n2(vP.xz*1.7+uT*.25)-.5,n2(vP.zx*1.7-uT*.2)-.5)*.05; vec3 wn=normalize(vec3(ripple.x,1.,ripple.y)), r=reflect(d,wn);
  vec3 pool=air(normalize(vec3(r.x,abs(r.y),r.z)))*mix(.62,1.,pow(1.-max(dot(-d,wn),0.),3.))*1.05;
  vec2 u=vP.xz*1.55, cf=abs(fract(u)-.5); float cw=fwidth(u.x)+fwidth(u.y), plant=mix(.16,smoothstep(.27+cw,.16,length(cf)),smoothstep(1.,.25,cw))*step(.28,id);
  vec3 green=mix(vec3(.05,.19,.04),vec3(.18,.32,.05),id)*(uSunC*.42+uMid*2.4+.1);
  vec3 c=mix(pool,green,plant*.72);
  vec3 earth=mix(vec3(.030,.075,.022),vec3(.115,.150,.045),a)*(uSunC*(max(dot(normalize(vec3(out2.x,.5,out2.y)),uSun),0.)*1.7+.14)+uMid*4.2+uHor*1.1);
  c=mix(c,earth,max(wall,lip*.8));
  vec3 bush=mix(vec3(.02,.06,.03),vec3(.07,.11,.035),a)*(uSunC*max(dot(normalize(n-g),uSun),0.)*1.8+uMid*3.); c=mix(c,bush,wild);
  // A learned row carries a line of light along its edge.
  float spark=.55+.45*pow(.5+.5*sin((vP.x+vP.z)*.22-uT*.7+i*1.9),3.);
  return c+vec3(1.25,.70,.24)*(lip*1.15*spark+exp(-f*9.)*.16*(1.-wall))*lit*(1.-wild)*.95;
}`;
const PETAL = `vec3 drift(vec3 p, vec4 d){ return p+vec3(sin(uT*.3+d.w*30.)*1.5,sin(uT*.4+d.w*50.)*.8,cos(uT*.25+d.w*20.)*1.5); }
vec3 hue(vec3 p, vec4 d){ return vec3(1.,.74,.38)*pow(.5+.5*sin(uT*(.6+d.z)+d.w*60.),3.)*step(d.x,uLearn+.1)*.9; }`;

export const sql: PlaceFactory = (k) => {
  k.gpu.relief('rock');
  // A valley that climbs on both sides and at the back; the steps are cut into this smooth slope.
  const base = (x: number, z: number) => {
    const mid = 7 * Math.sin(z * 0.035 + 0.6), d = Math.abs(x - mid), back = ss(-60, -150, z);
    return 0.4 + ss(2, 46, d) * 15 * (0.55 + 0.8 * vn(x * 0.022 + 4, z * 0.022 + 1)) + (fbm(x * 0.035 + 2, z * 0.035, 2) - 0.35) * 6.5 + back * (8 + vn(x * 0.02 + 8, z * 0.02) * 26) + ss(80, 130, d) * 14;
  };
  const steps = (x: number, z: number) => {
    const b = base(x, z), q = b / STEP, i = Math.floor(q), f = q - i;
    return b > 16 ? b : (i + ss(0.6, 1, f)) * STEP;
  };
  const r = rand(9), sparks: number[] = [];
  for (let i = 0; i < 130; i++) {
    const x = (r() - 0.5) * 70, z = 8 - r() * 70;
    sparks.push(x, steps(x, z) + 0.6 + r() * 3, z, r(), 0.05 + r() * 0.1, r(), r());
  }
  return {
    light: { sun: norm([0.12, 0.085, -1]), sunC: [1.25, 0.6, 0.3], zenith: [0.012, 0.045, 0.14], middle: [0.045, 0.115, 0.22], horizon: [0.2, 0.2, 0.25], air: [26, 60, 0.0046, 0.52] },
    shot: (t, wide) => ({ eye: [2 + Math.sin(t * 0.04) * 5, 17.5 + Math.sin(t * 0.05), 22 - 18 * (0.5 - 0.5 * Math.cos(t * 0.024))], yaw: Math.sin(t * 0.04) * 0.07, pitch: -0.2, fov: wide ? 0.8 : 0.98, horizon: wide ? 0.38 : 0.46 }),
    sky: skyLayer(k, `${CLOUDS} vec3 heaven(vec3 d, vec3 c){ return clouds(d,c,.55)+uSunC*smoothstep(.9991,.9995,dot(d,uSun))*2.6; }`),
    solid: [landLayer(k, land(k, 330, 330, 26, -200, (a) => 40 + 110 * a, steps, base, base), FIELD, `${lowMist(0.16)}*.3`)],
    glow: [moteLayer(k, sparks, PETAL, 9)],
  };
};
