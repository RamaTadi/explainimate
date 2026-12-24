/**
 * Shader pieces every place is built from. Light, sky and haze are shared, so a
 * mountain, a tower and a circuit all stand in the same air. A place only writes
 * the short part that is its own: `heaven` for a sky, `surface` for a material.
 */
export const HEAD = `#version 300 es
precision highp float; precision highp sampler2D;
uniform sampler2D uN, uRock, uLeaf; uniform float uT, uFade, uLearn; uniform vec2 uRes;
uniform vec3 uEye, uSun, uSunC, uZen, uMid, uHor;
uniform vec4 uAir; // width of the horizon light, width of the halo, haze per metre, exposure
float n2(vec2 p){ vec2 i=floor(p), f=p-i; f=f*f*(3.-2.*f); return texture(uN,(i+f+.5)/256.).r; }
float fbm(vec2 p){ float s=0., a=.5; for(int k=0;k<5;k++){ s+=a*n2(p); p=mat2(1.62,1.21,-1.21,1.62)*p+17.; a*=.5; } return s; }
float nz(vec3 p){ return n2(p.xy+p.z*1.31+vec2(3.7,9.1))*.5+n2(p.zy*1.07+p.x*.83)*.5; }
float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
vec3 air(vec3 d){
  float h=max(d.y,0.), s=max(dot(d,uSun),0.);
  vec3 c=mix(uHor,uMid,smoothstep(0.,.2,h)); c=mix(c,uZen,smoothstep(.1,.62,h));
  float side=pow(max(dot(normalize(vec3(d.x,0.,d.z)),normalize(vec3(uSun.x,0.,uSun.z))),0.),uAir.x);
  return c+uSunC*(side*exp(-h*9.)*.55+pow(s,uAir.y)*.22+pow(s,140.)*.45);
}
float hazeAt(float dist){ return 1.-exp(-pow(dist*uAir.z,1.7)); }
vec3 skyBehind(vec3 d){ return air(normalize(vec3(d.x,max(d.y,.015),d.z))); }
vec3 curve(vec3 c){ c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); return pow(clamp(c,0.,1.),vec3(1./2.2)); }
vec3 tone(vec3 c){ return curve(c*uFade*uAir.w)+(h1(gl_FragCoord.xy+fract(uT))-.5)/255.; }
out vec4 o;
`;

export const VSKY = `#version 300 es
void main(){ gl_Position=vec4(gl_VertexID==1?3.:-1., gl_VertexID==2?3.:-1., .99999, 1.); }`;
/** `body` defines `vec3 heaven(vec3 d, vec3 c)`: d is the view direction, c the plain sky. */
export const sky = (body: string) => `${HEAD}
uniform vec4 uLens; uniform mat3 uCam; uniform float uFlip;
${body}
void main(){
  vec2 p=(gl_FragCoord.xy/uRes*2.-1.-uLens.zw)*uLens.xy;
  vec3 d=normalize(uCam*vec3(p,-1.)); d.y*=uFlip;
  o=vec4(tone(heaven(d,air(d))),1.);
}`;
/** Far stars, twinkling. `wide` lets a place make part of the sky denser. */
export const STARFIELD = `
vec3 starfield(vec3 d, float wide){
  vec3 c=vec3(0.); float up=smoothstep(.02,.3,d.y);
  for(int k=0;k<2;k++){ float sc=k==0?95.:190.; vec2 u=vec2(atan(d.x,-d.z),asin(d.y))*sc; vec2 i=floor(u); vec2 r=vec2(h1(i),h1(i+7.7));
    float b=pow(h1(i+3.1),k==0?26.:14.); float s=smoothstep(.34,0.,length(fract(u)-.25-.5*r));
    c+=vec3(.8,.88,1.)*s*b*(.55+.45*sin(uT*(1.+r.x*2.)+r.y*40.))*(.18+wide*.5)*up; }
  return c;
}`;
export const CLOUDS = `
vec3 clouds(vec3 d, vec3 c, float amount){
  float h=max(d.y,0.); vec2 u=d.xz/(h+.16); float k=fbm(u*1.05+vec2(uT*.006,0.)), w=fbm(u*2.6+k*1.6);
  float cl=smoothstep(.42,.78,k*.62+w*.42)*smoothstep(.0,.14,h);
  vec3 lit=mix(uMid*1.15+uSunC*.05, uSunC*.62+uHor*.4, pow(max(dot(d,uSun),0.),2.));
  return mix(c,lit,cl*amount*(1.-smoothstep(.3,.75,h)*.75));
}`;

export const VLAND = `#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in float aE; uniform mat4 uVP; uniform float uFlip; out vec3 vP,vN; out float vE;
void main(){ vP=aP; vN=aN; vE=aE; gl_Position=uVP*vec4(aP.x,aP.y*uFlip,aP.z,1.); }`;
export const VTREE = `#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aI; uniform mat4 uVP; uniform float uFlip,uT; out vec3 vP,vN; out vec2 vE;
void main(){ float k=fract(aI.x*7.31+aI.z*3.17), a=k*6.28, c=cos(a), s=sin(a); vec3 p=aP*aI.w*vec3(1.,.8+.5*k,1.); p.x+=sin(uT*.9+aI.x+aI.z)*.012*aP.y*aI.w;
  vP=vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c)+aI.xyz; vN=vec3(aN.x*c-aN.z*s,aN.y,aN.x*s+aN.z*c); vE=vec2(k,clamp(aP.y,0.,1.)); gl_Position=uVP*vec4(vP.x,vP.y*uFlip,vP.z,1.); }`;
/** A box per copy: chips, towers, racks, lanterns. vL is the point in metres from the middle of its base. */
export const VBLOCK = `#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aI; layout(location=3) in vec4 aJ; uniform mat4 uVP; uniform float uFlip,uT; uniform vec4 uBurst;
out vec3 vP,vN,vL; flat out vec4 vI,vJ;
vec3 place(vec3 p, vec4 i, vec4 j);
void main(){ vL=aP*aJ.xyz; vN=aN; vI=aI; vJ=aJ; vP=place(vL,aI,aJ); gl_Position=uVP*vec4(vP.x,vP.y*uFlip,vP.z,1.); }`;
export const STAY = 'vec3 place(vec3 p, vec4 i, vec4 j){ return p+i.xyz; }';

/**
 * Opaque things. `body` defines `vec3 surface(vec3 n, vec3 d, float dist)` returning light.
 * `extra` is what the vertex shader passes on besides vP and vN. `mist` is how much of
 * it there is at this point and `fog` its colour.
 */
export const solid = (extra: string, body: string, mist = '0.', fog = 'skyBehind(d)', alpha = '1.') => `${HEAD}
in vec3 vP,vN; ${extra}
uniform float uClip;
// Height and slope of a tiling texture, projected along the three axes so steep faces don't smear.
float relief(sampler2D s, vec3 p, vec3 n, out vec3 g){
  vec3 w=pow(abs(n),vec3(4.)); w/=w.x+w.y+w.z;
  vec3 x=texture(s,p.zy).rgb, y=texture(s,p.xz).rgb, z=texture(s,p.xy).rgb;
  vec2 a=x.rg*2.-1., b=y.rg*2.-1., c=z.rg*2.-1.;
  g=vec3(0.,a.y,a.x)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(c.x,c.y,0.)*w.z; return x.b*w.x+y.b*w.y+z.b*w.z;
}
${body}
void main(){
  if(vP.y<uClip) discard;
  float a=${alpha}; if(a<.03) discard;
  vec3 v=vP-uEye; float dist=length(v); vec3 d=v/dist, c=surface(normalize(vN),d,dist);
  // Distance takes the sky's own colour, and mist lies in the low ground and drifts.
  float haze=hazeAt(dist), mist=${mist};
  c=mix(mix(c,${fog},clamp(mist*.8,0.,1.)),skyBehind(d),haze);
  o=vec4(tone(c),a);
}`;
export const lowMist = (fall: number) => `exp(-max(vP.y,0.)*${fall.toFixed(3)})*smoothstep(10.,75.,dist)*smoothstep(.28,.72,fbm(vP.xz*.045+vec2(uT*.022,uT*.012)))`;

export const VFLAT = `#version 300 es
layout(location=0) in vec3 aP; uniform mat4 uVP; out vec3 vP; void main(){ vP=aP; gl_Position=uVP*vec4(aP,1.); }`;
/**
 * A flat mirror: lake, wet street or polished board. uWave = ripple x, ripple y, size, least shine.
 * `body` defines `vec3 over(vec3 c, vec3 p, float dist)`, light added on top of the reflection.
 */
export const water = (body = 'vec3 over(vec3 c, vec3 p, float dist){ return c; }') => `${HEAD}
in vec3 vP; uniform sampler2D uMir; uniform vec4 uWave; uniform vec3 uDeep; uniform vec4 uRip[6];
float swell(vec2 p){ return n2(p+uT*vec2(.12,.2))+.5*n2(p*2.3-uT*vec2(.21,.1)); }
${body}
void main(){
  vec3 v=vP-uEye; float dist=length(v); vec3 d=v/dist;
  vec2 p=vP.xz*vec2(.55,.9)*uWave.z; float e=.12, a=swell(p); vec2 w=vec2(a-swell(p+vec2(e,0.)),a-swell(p+vec2(0.,e)))/e;
  float calm=smoothstep(.25,.75,fbm(vP.xz*.035+uT*.008)), crest=0.;
  vec2 bend=w*uWave.xy*mix(.35,1.,calm);
  // Rings that spread from a touch: x, z, age, strength.
  for(int k=0;k<6;k++) if(uRip[k].w>0.){ vec2 q=vP.xz-uRip[k].xy; float r=length(q), f=r-uRip[k].z*5.5, env=exp(-f*f*.22)*uRip[k].w*exp(-uRip[k].z*.55)*smoothstep(0.,.5,r); float s=sin(f*2.6)*env; bend+=q/max(r,.01)*s*vec2(.035,.06); crest+=max(s,0.); }
  vec2 uv=gl_FragCoord.xy/uRes+bend/(1.+dist*.018);
  vec3 r=pow(texture(uMir,clamp(uv,.002,.998)).rgb,vec3(2.2)); r=r*(.62+r*.7);
  float f=mix(uWave.w,1.,pow(1.-max(-d.y,0.),4.));
  vec3 c=r*f*1.02+uDeep*uFade+(uSunC*.10+uMid*1.4)*crest*uFade;
  c=over(c,vP,dist);
  float mist=smoothstep(16.,95.,dist)*smoothstep(.3,.75,fbm(vP.xz*.05+vec2(uT*.03,0.)));
  c=mix(c,pow(curve(skyBehind(d)*uFade*uAir.w),vec3(2.2)),max(mist*.5,hazeAt(dist)));
  o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2))+(h1(gl_FragCoord.xy)-.5)/255.,1.);
}`;

/** Stars far away. aD = when it lights (0..1), size, tint, phase. */
export const VSTAR = `#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in vec4 aD; uniform mat4 uVP; uniform float uFlip,uPx,uT,uLearn; uniform vec3 uEye; out vec4 vC; out float vK;
void main(){
  float on=smoothstep(aD.x-.004,aD.x+.004,uLearn-.0005), tw=.78+.22*sin(uT*(.7+aD.w)+aD.w*50.);
  vec3 q=vec3(aP.x,aP.y*uFlip,aP.z)*150.+uEye*vec3(1.,uFlip>0.?1.:0.,1.); gl_Position=uVP*vec4(q,1.); gl_Position.z=gl_Position.w*.99998;
  gl_PointSize=uPx*mix(1.7+aD.y*.7, 4.4+aD.y*13., on); vK=on;
  vec3 col=mix(vec3(1.,.80,.52),vec3(.62,.80,1.),aD.z); vC=vec4(mix(vec3(.55,.65,.9)*.34,col*1.25*tw,on),1.);
}`;
/** Lights in the scene. `body` defines `vec3 drift(vec3 p, vec4 d)` and `vec3 hue(vec3 p, vec4 d)`. */
export const mote = (body: string, max = 16) => `#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in vec4 aD; uniform mat4 uVP; uniform float uFlip,uPx,uT,uLearn; uniform vec3 uEye; uniform vec4 uBurst; out vec4 vC; out float vK;
float n1(float x){ return fract(sin(x*91.7)*437.58); }
${body}
void main(){ vec3 p=drift(aP,aD); gl_Position=uVP*vec4(p.x,p.y*uFlip,p.z,1.); float d=gl_Position.w; gl_PointSize=uPx*clamp(700.*aD.y/d,1.5,${max.toFixed(1)}); vK=1.; vC=vec4(hue(p,aD)*smoothstep(170.,60.,d),1.); }`;
export const FPOINT = `#version 300 es
precision highp float; in vec4 vC; in float vK; uniform float uFade; out vec4 o;
void main(){ vec2 p=gl_PointCoord*2.-1.; float r=length(p); if(r>1.) discard;
  float core=exp(-r*r*mix(3.5,38.,vK)), halo=pow(1.-r,2.6)*.34*vK, ray=vK*.22*(exp(-abs(p.x)*26.)+exp(-abs(p.y)*26.))*pow(1.-r,2.);
  o=vec4(vC.rgb*(core+halo+ray)*uFade,1.); }`;

/**
 * Signals: ribbons that always face the viewer, with bright packets running along them.
 * aS = side, metres along, random id, when it lights. uFlow = resting light, packets per metre, speed, tail.
 */
export const VFLOW = `#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in vec3 aT; layout(location=2) in vec4 aS; layout(location=3) in float aW; uniform mat4 uVP; uniform float uFlip,uPx; uniform vec2 uRes; uniform vec3 uEye; uniform vec4 uLens;
out vec4 vS; out vec3 vP; out float vX;
void main(){ vec3 e=uEye*vec3(1.,uFlip,1.)-aP; float dist=length(e), least=dist*uLens.y*2./uRes.y*uPx*1.1, w=max(aW,least);
  vec3 sd=normalize(cross(aT,e)+vec3(1e-5,0.,0.)); vP=aP+sd*aS.x*w; vP.y=max(vP.y,min(aP.y,.07)); vS=aS; vX=aW/w; gl_Position=uVP*vec4(vP.x,vP.y*uFlip,vP.z,1.); }`;
export const FFLOW = `${HEAD}
in vec4 vS; in vec3 vP; in float vX; uniform vec4 uFlow; uniform vec3 uColA,uColB; uniform float uSpark;
void main(){
  float dist=distance(vP,uEye), x=vS.x, core=exp(-x*x*9.), glow=exp(-x*x*2.6)-.074;
  float q=fract(vS.y*uFlow.y-uT*uFlow.z*(.6+.8*vS.z)+vS.z*17.), comet=pow(q,uFlow.w)*smoothstep(1.,.965,q);
  float on=smoothstep(vS.w-.02,vS.w+.02,uLearn+.001);
  vec3 col=mix(uColA,uColB,fract(vS.z*7.3));
  vec3 c=col*(core+glow*.35)*uFlow.x*mix(.18,1.,on)+(col*glow+mix(col,vec3(1.),.6)*core)*comet*on*uSpark;
  o=vec4(c*mix(.35,1.,vX)*(1.-hazeAt(dist))*uFade,1.);
}`;
