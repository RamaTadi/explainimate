/** Generative AI: words becoming light. Tokens rise from the ice and weave themselves into an aurora. */
import { land, landLayer, moteLayer, skyLayer, waterLayer } from '../build';
import { STARFIELD, lowMist } from '../glsl';
import { fbm, norm, rand, ridged, ss } from '../noise';
import type { PlaceFactory } from '../place';
import { SNOW } from './home';

const AURORA = `${STARFIELD}
float sheet(vec2 p){ // bright where a slow fold of noise crosses its middle
  vec2 q=p*vec2(.55,.30); q+=1.35*vec2(n2(q*.9+uT*.020),n2(q*.9+9.-uT*.016)); float a=abs(n2(q*1.15+3.)-.5)*2.; return exp(-a*a*120.)*smoothstep(.12,.50,n2(p*.23+uT*.01+5.));
}
vec3 heaven(vec3 d, vec3 c){
  c+=starfield(d,.5); if(d.y<.03) return c;
  vec3 sum=vec3(0.); float j=h1(gl_FragCoord.xy+fract(uT)*7.);
  // Look up through the curtain layer by layer: green at the foot, violet at the top.
  for(int i=0;i<22;i++){ float h=(float(i)+j)/22.; vec2 p=d.xz/(d.y+.10)*(1.+h*.85)*1.15+vec2(1.05,.35); float v=sheet(p);
    // Vertical strokes, like lines of text seen from far away.
    float ray=.45+.75*n2(vec2(p.x*7.+p.y*3.,uT*.25)); vec3 k=mix(vec3(.10,1.,.55),vec3(.62,.22,1.05),smoothstep(.08,.75,h)); sum+=k*v*ray*exp(-h*2.1)*(1.-exp(-h*22.)); }
  return c+sum*.95*smoothstep(.03,.20,d.y)*mix(.55,1.35,uLearn);
}`;
const TOKEN = `vec3 drift(vec3 p, vec4 d){ float a=fract(uT*(.018+.02*d.z)+d.w); return vec3(p.x+sin(a*5.+d.w*9.)*2.2*a,a*a*34.+.1,p.z-a*9.); }
vec3 hue(vec3 p, vec4 d){ float a=fract(uT*(.018+.02*d.z)+d.w); return mix(mix(vec3(.7,1.,.85),vec3(.2,1.,.6),a*2.),vec3(.7,.35,1.2),smoothstep(.4,1.,a))*sin(pow(a,.6)*3.14)*(.2+.8*step(d.x,uLearn+.25)); }`;

export const genai: PlaceFactory = (k) => {
  k.gpu.relief('rock');
  const h = (x: number, z: number) => {
    const side = ss(26, 70, Math.abs(x - 6 * Math.sin(z * 0.03))), back = ss(-96, -140, z), m = Math.max(side * 0.8, back);
    return -1.1 + m * (2 + ridged(x * 0.019 + 14, z * 0.019 + 3, 7) * 20) + (fbm(x * 0.07 + 3, z * 0.07, 3) - 0.56) * 5;
  };
  const r = rand(61), tokens: number[] = [];
  // Tokens leave in short lines, one after another, like a sentence being written.
  for (let l = 0; l < 46; l++) {
    const x = (r() - 0.5) * 58, z = -6 - r() * 66, w = r(), s = r();
    for (let i = 0; i < 11; i++) tokens.push(x + i * 0.62, 0, z, r(), 0.14 + r() * 0.16, s, w + i * 0.014);
  }
  const mist = lowMist(0.5);
  return {
    light: { sun: norm([0.1, 0.02, -1]), sunC: [0.04, 0.24, 0.24], zenith: [0.004, 0.008, 0.028], middle: [0.008, 0.03, 0.068], horizon: [0.02, 0.075, 0.115], air: [3, 7, 0.006, 0.52] },
    shot: (t, wide) => ({ eye: [Math.sin(t * 0.04) * 3, 3 + Math.sin(t * 0.06) * 0.35, 4 - 16 * (0.5 - 0.5 * Math.cos(t * 0.02))], yaw: Math.sin(t * 0.031) * 0.08, pitch: 0, fov: wide ? 0.92 : 1.06, horizon: wide ? 0.56 : 0.6 }),
    sky: skyLayer(k, AURORA),
    solid: [landLayer(k, land(k, 220, 190, 10, -190, (a) => 50 + 125 * a, h), SNOW, mist)],
    water: waterLayer(k, [0.004, 0.014, 0.7, 0.42], [0.003, 0.014, 0.022]),
    glow: [moteLayer(k, tokens, TOKEN, 14)],
  };
};
