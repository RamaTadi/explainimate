import * as THREE from 'three';
import { C, cl } from './ease';

export type P3 = [number, number, number];
/** Colours are used as display values (no colour-space conversion anywhere in this stage). */
export const col = (hex: string) => new THREE.Color().setStyle(hex, THREE.LinearSRGBColorSpace);

export const NOISE = /* glsl */ `
float h3(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float a=.5,s=0.; for(int i=0;i<OCT;i++){ s+=a*n3(p); p=p*2.03+17.1; a*=.5; } return s; }
`;

const PREMUL = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor } as const;

export interface Glow { obj: THREE.Sprite; set(p: P3, size: number, a: number): void }
export interface Label { obj: THREE.Sprite; text(s: string, color?: string): void; set(p: P3, a: number, s?: number): void }
export interface Beam { obj: THREE.Mesh; set(a: P3, b: P3, prog: number, alpha: number, o?: { mid?: P3; pulse?: number; flow?: number; color?: string }): void; ring(c: P3, u: P3, v: P3, prog: number, alpha: number, flow?: number): void }
export interface Panel { obj: THREE.Mesh; set(p: P3, w: number, h: number, a: number, o?: { fill?: string; fa?: number; stroke?: string; glow?: number }): void }
export interface Planet { obj: THREE.Group; set(p: P3, r: number, a: number, spin: number, hi?: number): void }
export interface Ship { obj: THREE.Group; set(p: P3, s: number, a: number, thrust: number, tilt?: number): void }

/** Factory for every drawable. Tracks GPU resources so one dispose() frees them all. */
export class Kit {
  /** Alpha of the site being updated; every setter multiplies by it. */
  a = 1;
  labelScale = 1;
  private bin: { dispose(): void }[] = [];
  private texts = new Map<string, { tex: THREE.CanvasTexture; ar: number }>();
  private glowTex: THREE.Texture;
  private beamGeo: THREE.BufferGeometry;
  private plane = this.own(new THREE.PlaneGeometry(1, 1));
  private sphere = this.own(new THREE.SphereGeometry(1, 48, 32));
  private hull: THREE.BufferGeometry;
  private fin: THREE.BufferGeometry;

  constructor() {
    this.glowTex = this.canvasTex(128, 128, (g) => {
      const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.08, 'rgba(255,255,255,.8)'); r.addColorStop(0.2, 'rgba(255,255,255,.34)');
      r.addColorStop(0.45, 'rgba(255,255,255,.1)'); r.addColorStop(0.75, 'rgba(255,255,255,.02)'); r.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    });
    const N = 56, pos: number[] = [], idx: number[] = [];
    for (let i = 0; i <= N; i++) { pos.push(i / N, -1, 0, i / N, 1, 0); if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
    this.beamGeo = this.own(new THREE.BufferGeometry());
    this.beamGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    this.beamGeo.setIndex(idx);
    const prof = [[0, 1], [0.1, 0.86], [0.2, 0.6], [0.27, 0.25], [0.29, -0.2], [0.25, -0.6], [0.16, -0.8], [0.2, -0.92], [0, -0.9]].map(([x, y]) => new THREE.Vector2(x, y));
    this.hull = this.own(new THREE.LatheGeometry(prof, 24)); this.hull.rotateZ(-Math.PI / 2);
    const s = new THREE.Shape(); s.moveTo(0.05, 0.2); s.lineTo(-0.62, 0.66); s.lineTo(-0.9, 0.66); s.lineTo(-0.66, 0.1); s.lineTo(-0.66, -0.1); s.lineTo(-0.9, -0.66); s.lineTo(-0.62, -0.66); s.lineTo(0.05, -0.2);
    this.fin = this.own(new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false })); this.fin.translate(0, 0, -0.03);
  }

  own<T extends { dispose(): void }>(x: T): T { this.bin.push(x); return x; }
  dispose() { this.bin.forEach((x) => x.dispose()); this.bin = []; this.texts.clear(); }

  canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); if (g) draw(g);
    const t = this.own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; return t;
  }

  glow(color: string): Glow {
    const m = this.own(new THREE.SpriteMaterial({ map: this.glowTex, color: col(color), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    const obj = new THREE.Sprite(m);
    return { obj, set: (p, size, a) => { const o = cl(a) * this.a; obj.visible = o > 0.004 && size > 0; m.opacity = o; obj.position.set(...p); obj.scale.set(size, size, 1); } };
  }

  private textTex(s: string, color: string, mono: boolean, weight: number) {
    const key = `${s}|${color}|${mono}|${weight}`; const hit = this.texts.get(key); if (hit) return hit;
    const font = `${weight} 72px ${mono ? "ui-monospace, 'SF Mono', Menlo, Consolas, monospace" : 'system-ui, sans-serif'}`;
    const probe = document.createElement('canvas').getContext('2d'); if (probe) probe.font = font;
    const w = Math.ceil((probe?.measureText(s).width ?? s.length * 44) + 48);
    const tex = this.canvasTex(w, 112, (g) => {
      g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.shadowColor = 'rgba(4,6,20,.95)'; g.shadowBlur = 14; g.fillStyle = color;
      g.lineWidth = 7; g.lineJoin = 'round'; g.strokeStyle = 'rgba(5,7,22,.7)'; g.strokeText(s, w / 2, 58);
      g.fillText(s, w / 2, 58); g.shadowBlur = 0; g.fillText(s, w / 2, 58);
    });
    tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter;
    const r = { tex, ar: w / 112 }; this.texts.set(key, r); return r;
  }

  /** Billboard text; `size` is the em size in world units (1 unit = 80 px of a 1280 px stage). */
  label(s: string, color: string = C.ink, size = 0.45, o: { mono?: boolean; weight?: number } = {}): Label {
    const mono = o.mono ?? true, weight = o.weight ?? 600;
    const m = this.own(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false }));
    const obj = new THREE.Sprite(m); obj.renderOrder = 10;
    let ar = 1, cur = color;
    const text = (x: string, c = cur) => { cur = c; const r = this.textTex(x, c, mono, weight); ar = r.ar; if (m.map !== r.tex) { m.map = r.tex; m.needsUpdate = true; } };
    text(s);
    return { obj, text, set: (p, a, k = 1) => { const op = cl(a) * this.a; obj.visible = op > 0.01 && k > 0.01; m.opacity = op; obj.position.set(...p); const h = size * k * this.labelScale * (112 / 72); obj.scale.set(h * ar, h, 1); } };
  }

  /** Glowing ribbon along a quadratic curve (or a full ring), drawn up to `prog`, with optional arrow head and travelling pulse. */
  beam(color: string, o: { w?: number; arrow?: boolean; core?: number } = {}): Beam {
    const u = {
      p0: { value: new THREE.Vector3() }, p1: { value: new THREE.Vector3() }, p2: { value: new THREE.Vector3() }, ring: { value: 0 }, prog: { value: 0 }, w: { value: o.w ?? 0.16 },
      c: { value: col(color) }, a: { value: 0 }, len: { value: 1 }, arrow: { value: o.arrow ? 1 : 0 }, core: { value: o.core ?? 0.16 }, pulse: { value: -9 }, flow: { value: -1 },
    };
    const m = this.own(new THREE.ShaderMaterial({ ...PREMUL, side: THREE.DoubleSide, uniforms: u,
      vertexShader: `uniform vec3 p0,p1,p2; uniform float ring,prog,w; varying float s,v,g;
      void main(){ float x=position.x*prog; v=position.x; g=x; s=position.y; vec3 P,T;
       if(ring>.5){ float q=x*6.28318; P=p0+cos(q)*p1+sin(q)*p2; T=-sin(q)*p1+cos(q)*p2; }
       else { P=mix(mix(p0,p1,x),mix(p1,p2,x),x); T=mix(p1-p0,p2-p1,x); }
       vec4 mv=modelViewMatrix*vec4(P,1.); vec3 t=normalize((modelViewMatrix*vec4(T+vec3(1e-5),0.)).xyz);
       mv.xyz+=normalize(cross(t,normalize(mv.xyz)))*s*w; gl_Position=projectionMatrix*mv; }`,
      fragmentShader: `uniform vec3 c; uniform float a,len,arrow,core,pulse,flow,prog,w; varying float s,v,g;
      void main(){ float d=abs(s), k=core, L=len*max(prog,.001), back=(1.-v)*L;
       if(arrow>.5){ float hl=w*1.7; if(back<hl) k=.72*back/hl; }
       float aa=fwidth(s)*1.2+.02; float body=smoothstep(k+aa,k-aa,d);
       float gl=exp(-d*d*7.)*(1.-d)*.5;
       float br=1.; if(flow>=0.) br=.55+.9*pow(.5+.5*sin(6.28318*(g*len*.45-flow)),6.);
       float pu=exp(-pow((g-pulse)*len*1.6,2.));
       vec3 o=c*(body*br+gl*br)+mix(c,vec3(1.),.6)*pu*(body*1.2+gl*2.);
       gl_FragColor=vec4(o*a,body*a*.6); }` }));
    const obj = new THREE.Mesh(this.beamGeo, m); obj.frustumCulled = false; obj.visible = false;
    const base = col(color);
    return {
      obj,
      set: (p, q, prog, alpha, x = {}) => {
        const al = cl(alpha) * this.a; obj.visible = al > 0.005 && prog > 0.002; if (!obj.visible) return;
        u.p0.value.set(...p); u.p2.value.set(...q); if (x.mid) u.p1.value.set(...x.mid); else u.p1.value.copy(u.p0.value).lerp(u.p2.value, 0.5);
        u.len.value = (u.p0.value.distanceTo(u.p2.value) + u.p0.value.distanceTo(u.p1.value) + u.p1.value.distanceTo(u.p2.value)) / 2;
        u.ring.value = 0; u.prog.value = cl(prog); u.a.value = al; u.pulse.value = x.pulse ?? -9; u.flow.value = x.flow ?? -1; u.c.value.copy(x.color ? col(x.color) : base);
      },
      ring: (c0, a, b, prog, alpha, flow = -1) => {
        const al = cl(alpha) * this.a; obj.visible = al > 0.005 && prog > 0.002; if (!obj.visible) return;
        u.p0.value.set(...c0); u.p1.value.set(...a); u.p2.value.set(...b); u.len.value = Math.PI * (u.p1.value.length() + u.p2.value.length());
        u.ring.value = 1; u.prog.value = cl(prog); u.a.value = al; u.pulse.value = -9; u.flow.value = flow;
      },
    };
  }

  /** Rounded glass panel with a neon edge. Pass a radius of half the size for a circle. */
  panel(stroke: string = C.ink, radius = 0.14): Panel {
    const M = 0.35;
    const u = { size: { value: new THREE.Vector2(1, 1) }, r: { value: radius }, fc: { value: col('#141a3c') }, sc: { value: col(stroke) }, fa: { value: 0.72 }, gl: { value: 0.35 }, a: { value: 0 } };
    const base = col(stroke), dark = col('#141a3c');
    const m = this.own(new THREE.ShaderMaterial({ ...PREMUL, uniforms: u,
      vertexShader: `uniform vec2 size; varying vec2 p; void main(){ p=position.xy*(size+${(M * 2).toFixed(2)}); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,0.,1.); }`,
      fragmentShader: `uniform vec2 size; uniform vec3 fc,sc; uniform float r,fa,gl,a; varying vec2 p;
      void main(){ float R=min(r,min(size.x,size.y)*.5); vec2 q=abs(p)-size*.5+R; float d=length(max(q,0.))+min(max(q.x,q.y),0.)-R;
       float aa=fwidth(d); float in_=smoothstep(aa,-aa,d); float ln=smoothstep(.024+aa,.024-aa*.3,abs(d));
       float g=d>0.?exp(-d*9.)*(1.-smoothstep(.2,${M.toFixed(2)},d)):exp(d*7.)*.7; float sh=.75+.5*smoothstep(-size.y*.5,size.y*.5,p.y);
       float f=in_*fa; vec3 o=fc*f*sh*(1.-ln)+sc*ln+sc*g*gl*.8; gl_FragColor=vec4(o*a,max(f,ln)*a); }` }));
    const obj = new THREE.Mesh(this.plane, m); obj.frustumCulled = false;
    return { obj, set: (p, w, h, a, o = {}) => {
      const al = cl(a) * this.a; obj.visible = al > 0.005 && w > 0.01 && h > 0.01; if (!obj.visible) return;
      obj.position.set(...p); u.size.value.set(w, h); u.a.value = al; u.fa.value = o.fa ?? 0.72; u.gl.value = o.glow ?? 0.35;
      u.fc.value.copy(o.fill ? col(o.fill) : dark); u.sc.value.copy(o.stroke ? col(o.stroke) : base);
    } };
  }

  /** Lit procedural world with an atmosphere rim and a halo. */
  planet(a1: string, b1: string, atm: string, seed: number, o: { bands?: number; ring?: string; oct?: number; halo?: number } = {}): Planet {
    const g = new THREE.Group();
    const u = { ca: { value: col(a1) }, cb: { value: col(b1) }, at: { value: col(atm) }, seed: { value: seed * 7.31 }, bands: { value: o.bands ?? 2.4 }, a: { value: 1 }, spin: { value: 0 }, hi: { value: 0 } };
    const m = this.own(new THREE.ShaderMaterial({ uniforms: u, transparent: true, defines: { OCT: o.oct ?? 4 },
      vertexShader: `varying vec3 n,p,e; void main(){ p=position; n=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); e=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
      fragmentShader: NOISE + `uniform vec3 ca,cb,at; uniform float seed,bands,a,spin,hi; varying vec3 n,p,e;
      void main(){ float c=cos(spin),s=sin(spin); vec3 q=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);
       float w=fbm(q*2.2+seed); float f=fbm(vec3(q.x*1.6,q.y*bands*1.6,q.z*1.6)+w*1.5+seed); f=smoothstep(.25,.75,f);
       vec3 N=normalize(n); float l=dot(N,normalize(vec3(-.55,.62,.56))); float day=smoothstep(-.25,.95,l);
       vec3 o=mix(ca,cb,f)*(.10+1.05*day); o+=vec3(1.)*pow(max(l,0.),18.)*.1;
       float fr=pow(1.-max(dot(N,normalize(e)),0.),2.6); o+=at*fr*(.35+1.1*smoothstep(-.4,.8,l)+hi); o+=at*hi*.18;
       gl_FragColor=vec4(o,a); }` }));
    const mesh = new THREE.Mesh(this.sphere, m); g.add(mesh);
    const halo = this.glow(atm); g.add(halo.obj);
    const ring = o.ring ? this.ringDisc(o.ring) : null; if (ring) g.add(ring.mesh);
    const hs = o.halo ?? 0.55;
    return { obj: g, set: (p, r, al, spin, hi = 0) => {
      const x = cl(al) * this.a; g.visible = x > 0.01 && r > 0.001; if (!g.visible) return;
      g.position.set(...p); g.scale.setScalar(r); u.a.value = x; m.depthWrite = x > 0.6; u.spin.value = spin; u.hi.value = hi;
      halo.set([0, 0, 0], 4.2 + hi * 1.4, al * (hs + hi * 0.4)); if (ring) ring.mat.opacity = x * 0.85;
    } };
  }

  private ringDisc(color: string) {
    const tex = this.canvasTex(256, 256, (g) => { for (let r = 74; r < 126; r++) { g.beginPath(); g.arc(128, 128, r, 0, 7); g.lineWidth = 1.3; g.strokeStyle = `rgba(255,255,255,${(0.35 + 0.45 * Math.sin(r * 0.7) * Math.sin(r * 0.23)) * Math.sin(((r - 74) / 52) * Math.PI)})`; g.stroke(); } });
    const mat = this.own(new THREE.MeshBasicMaterial({ map: tex, color: col(color), transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    const mesh = new THREE.Mesh(this.plane, mat); mesh.scale.setScalar(4.4); mesh.rotation.set(-1.25, 0.25, 0); return { mesh, mat };
  }

  ship(color: string): Ship {
    const g = new THREE.Group(), u = { c: { value: col(color) }, a: { value: 1 } }, u2 = { c: { value: col('#5a6496') }, a: u.a };
    const mk = (un: typeof u) => this.own(new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, uniforms: un,
      vertexShader: `varying vec3 n; varying float x; void main(){ x=position.x; n=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform vec3 c; uniform float a; varying vec3 n; varying float x; void main(){ vec3 N=normalize(n); if(!gl_FrontFacing) N=-N; float l=dot(N,normalize(vec3(-.4,.75,.5))); vec3 b=mix(vec3(.86,.89,1.),c,max(step(.52,x),step(abs(x+.32),.09)));
       vec3 o=b*(.2+.8*smoothstep(-.3,1.,l))+c*pow(1.-abs(N.z),2.5)*.6; gl_FragColor=vec4(o,a); }` }));
    const a = new THREE.Mesh(this.fin, mk(u2)), b = new THREE.Mesh(this.hull, mk(u));
    const e = this.glow('#ffb060'), e2 = this.glow(color); a.rotation.x = 0.9; g.add(a, b, e.obj, e2.obj);
    return { obj: g, set: (p, s, al, thrust, tilt = 0) => {
      const x = cl(al) * this.a; g.visible = x > 0.01; if (!g.visible) return; g.position.set(...p); g.scale.setScalar(s); g.rotation.set(0.25, -0.18, tilt); u.a.value = x;
      e.set([-1 - thrust * 0.25, 0, 0], 1 + thrust * 1.6, al * (0.45 + thrust * 0.5)); e2.set([0, 0, -0.3], 3, al * 0.25);
    } };
  }

  /** Point cloud with per-point size and colour, morphing from `from` to `to`. */
  cloud(n: number, fill: (i: number) => { from: P3; to: P3; color: string; size: number; d?: number }, square = false) {
    const f: number[] = [], to: number[] = [], c: number[] = [], sz: number[] = [];
    for (let i = 0; i < n; i++) { const q = fill(i), k = col(q.color); f.push(...q.from); to.push(...q.to); c.push(k.r, k.g, k.b); sz.push(q.size, q.d ?? 0); }
    const g = this.own(new THREE.BufferGeometry());
    g.setAttribute('position', new THREE.Float32BufferAttribute(f, 3)); g.setAttribute('to', new THREE.Float32BufferAttribute(to, 3)); g.setAttribute('col', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('sz', new THREE.Float32BufferAttribute(sz, 2));
    const u = { k: { value: 0 }, a: { value: 0 }, spin: { value: 0 }, px: { value: 1 }, time: { value: 0 }, sq: { value: square ? 1 : 0 }, hue: { value: 0 } };
    const m = this.own(new THREE.ShaderMaterial({ ...PREMUL, uniforms: u,
      vertexShader: `attribute vec3 to,col; attribute vec2 sz; uniform float k,spin,px,time; varying vec3 c; varying float f;
      void main(){ float q=clamp(k*(1.+.6)-sz.y*.6,0.,1.); q=q*q*(3.-2.*q); float an=spin*(1.-q)*(1.+1.5/(1.+length(position.xz))); vec3 p=position; p=vec3(cos(an)*p.x+sin(an)*p.z,p.y,-sin(an)*p.x+cos(an)*p.z);
       p=mix(p,to,q); vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize=max(1.,sz.x*px/-mv.z); c=col; f=.8+.2*sin(time*2.+sz.y*40.); }`,
      fragmentShader: `uniform float a,sq; varying vec3 c; varying float f; void main(){ vec2 q=gl_PointCoord-.5; float d=length(q); if(sq>.5){ gl_FragColor=vec4(c*a,a); return; } float b=exp(-d*d*22.)*(1.-smoothstep(.4,.5,d)); gl_FragColor=vec4(c*b*a*f,0.); }` }));
    const obj = new THREE.Points(g, m); obj.frustumCulled = false; return { obj, u };
  }

  mesh(geo: THREE.BufferGeometry, mat: THREE.Material) { return new THREE.Mesh(this.own(geo), this.own(mat)); }
  get quad() { return this.plane; }
}
