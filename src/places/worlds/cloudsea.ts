/** A sea of cloud seen from above, shared by the AWS and leaderboard places. */
import type { Kit } from '../gpu';
import { HEAD } from '../glsl';
import type { Layer } from '../place';

/** Things that stand in the cloud melt into it towards their feet: mist, its colour, and how solid they are. Draw them as `sheer`. */
export const IN_CLOUD: [string, string, string] = ['smoothstep(6.5,1.,vP.y)*1.25', 'mix(uMid*.75+uZen*.6,uMid*1.5+uHor*.75,smoothstep(-6.,.5,vP.y))*.92+uSunC*mix(.03,.13,smoothstep(-6.,.5,vP.y))', 'smoothstep(.5,7.5,vP.y)'];

const V = `#version 300 es
layout(location=0) in vec3 aP; uniform mat4 uVP; uniform sampler2D uN; uniform float uT; out vec3 vP;
float n2(vec2 p){ vec2 i=floor(p), f=p-i; f=f*f*(3.-2.*f); return textureLod(uN,(i+f+.5)/256.,0.).r; }
void main(){ vec2 q=aP.xz*.030+vec2(uT*.010,uT*.016); float y=n2(q)*6.4+n2(q*2.3+7.)*3.4; vP=vec3(aP.x,y-6.,aP.z); gl_Position=uVP*vec4(vP,1.); }`;
const F = `${HEAD}
in vec3 vP; uniform vec3 uUnder;
float puff(vec2 p){ vec2 q=p*.030+vec2(uT*.010,uT*.016); return n2(q)*6.4+n2(q*2.3+7.)*3.4+n2(q*5.3+uT*.03)*2.+n2(q*11.-uT*.04)*1.+n2(q*23.)*.45; }
void main(){
  vec3 v=vP-uEye; float dist=length(v); vec3 d=v/dist; float e=.35+dist*.006, a=puff(vP.xz);
  vec3 n=normalize(vec3(a-puff(vP.xz+vec2(e,0.)),e*.75,a-puff(vP.xz+vec2(0.,e))));
  float low=smoothstep(4.2,9.2,a), wrap=max(dot(n,uSun)*.6+.4,0.);
  vec3 c=mix(uMid*.75+uZen*.6,uMid*1.5+uHor*.75,low)*(.35+.65*n.y)+uSunC*(wrap*wrap*.55*mix(.15,1.,low)+pow(max(dot(d,uSun),0.),5.)*low*.28);
  // Something is alive below: light breathing up through the thin places.
  c+=uUnder*(1.-low)*(.35+.65*n2(vP.xz*.05+uT*.05))*(.25+uLearn);
  c=mix(c,skyBehind(d),hazeAt(dist)); o=vec4(tone(c),1.);
}`;
export function cloudSea(k: Kit, under: [number, number, number]): Layer {
  const v: number[] = [], ix: number[] = [], N = 110;
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const q = j / N, c = j * (N + 1) + i;
    v.push(((i / N) * 2 - 1) * (60 + 260 * q), 0, 30 - 330 * Math.pow(q, 1.4));
    if (i < N && j < N) ix.push(c, c + 1, c + N + 1, c + 1, c + N + 2, c + N + 1);
  }
  return { prog: k.program(V, F), mesh: k.mesh(v, [3], { index: ix }), vals: { uUnder: under } };
}
