/**
 * The only file that talks to WebGL. One lit shader, instanced meshes, no
 * textures and no post-processing, so it stays cheap on a phone.
 *
 * Every instance carries: position(3) scale(3) rotation quaternion(4) colour(3)
 * emit(1) gloss(1). `emit` blends towards the single accent colour as pure light.
 */
import type { Geo } from './geometry';

export type RGB = [number, number, number];
export const STRIDE = 15;

const VS = `#version 300 es
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor;
layout(location=2) in vec3 iPos; layout(location=3) in vec3 iScale; layout(location=4) in vec4 iQuat;
layout(location=5) in vec4 iCol; layout(location=6) in float iGloss;
uniform mat4 uView, uProj;
out vec3 vW, vN, vL; out vec4 vCol; out float vGloss;
vec3 rot(vec4 q, vec3 v){ return v + 2.0*cross(q.xyz, cross(q.xyz, v) + q.w*v); }
void main(){
  vL = aPos; vW = rot(iQuat, aPos*iScale) + iPos; vN = rot(iQuat, aNor/iScale);
  vCol = iCol; vGloss = iGloss;
  gl_Position = uProj * uView * vec4(vW, 1.0);
}`;

// Shared by all fragment shaders: the quiet-behind-text mask, sRGB output and dither.
const COMMON = `#version 300 es
precision highp float;
uniform vec3 uCanvas; uniform vec4 uSlot; uniform vec3 uMask; uniform vec2 uRes;
out vec4 o;
float mask(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  float r = length((p - uSlot.xy)/uSlot.zw);
  return mix(uMask.x, uMask.y, 1.0 - smoothstep(0.55, 1.35, r)) * uMask.z;
}
vec3 srgb(vec3 c){ c = clamp(c, 0.0, 1.0); return mix(c*12.92, 1.055*pow(c, vec3(1.0/2.4)) - 0.055, step(0.0031308, c)); }
float dither(){ return (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)))*43758.5453) - 0.5)/255.0; }
`;

const FS = `${COMMON}
in vec3 vW, vN, vL; in vec4 vCol; in float vGloss;
uniform vec3 uEye, uKeyDir, uKey, uSky, uGround, uAccent, uPtPos, uPt; uniform vec2 uFog;
uniform float uRim, uAlpha, uPtFall, uEngrave, uSweep;
void main(){
  vec3 N = normalize(vN), V = normalize(uEye - vW);
  float band = 0.0;
  if (uEngrave > 0.0) {
    // Fine turned rings, like the back of a watch: the normal is cut, not the mesh.
    float r = length(vL.xy), a = atan(vL.y, vL.x), face = step(r, 0.92)*step(0.01, vL.z);
    float ring = r < 0.74 ? sin(r*95.0) : sin(a*72.0)*step(r, 0.9);
    vec2 dir = r < 0.74 ? vL.xy/max(r, 0.001) : vec2(-vL.y, vL.x)/max(r, 0.001);
    float fade = 1.0 - smoothstep(0.25, 0.9, fwidth(r)*95.0/3.14);
    N = normalize(N + vec3(dir*ring*0.22*fade*face*uEngrave, 0.0));
    // Turned metal reflects a light as a bow tie through the centre; uSweep turns it.
    float bow = abs(cos(a - uSweep));
    band = pow(bow, 22.0)*smoothstep(0.02, 0.4, r)*face*uEngrave;
  }
  vec3 H = normalize(uKeyDir + V);
  float d = 0.5 + 0.5*dot(N, uKeyDir); d *= d;
  vec3 light = uKey*d + mix(uGround, uSky, 0.5 + 0.5*N.y);
  float s = pow(max(dot(N, H), 0.0), mix(10.0, 90.0, vGloss))*vGloss;
  float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0)*uRim;
  vec3 toP = uPtPos - vW; float pd = length(toP);
  float p = max(0.35 + 0.65*dot(N, toP/max(pd, 0.001)), 0.0)/(1.0 + pd*pd*uPtFall);
  vec3 c = vCol.rgb*(light + uPt*p*3.0) + uKey*s*0.55 + uSky*rim + uPt*p*0.10 + uKey*band*0.38;
  c = mix(c, uAccent, vCol.a);
  c = mix(c, uCanvas, smoothstep(uFog.x, uFog.y, distance(uEye, vW))*(1.0 - 0.5*vCol.a));
  o = vec4(srgb(mix(uCanvas, c, mask())) + dither(), uAlpha);
}`;

const FS_SHADOW = `${COMMON}
in vec3 vW, vN, vL; in vec4 vCol; in float vGloss;
void main(){ float r = 1.0 - min(dot(vL.xy, vL.xy), 1.0); o = vec4(srgb(vCol.rgb), r*r*vCol.a*mask()); }`;

const VS_SKY = `#version 300 es
void main(){ vec2 p = vec2(gl_VertexID==1?3.0:-1.0, gl_VertexID==2?3.0:-1.0); gl_Position = vec4(p, 0.9999, 1.0); }`;
const FS_SKY = `${COMMON}
uniform vec4 uGlow; uniform vec3 uAccent;
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  float r = length(p - uGlow.xy)/uGlow.z;
  float g = (exp(-r*r*3.0)*0.65 + exp(-r*2.2)*0.35)*uGlow.w;
  o = vec4(srgb(mix(uCanvas, uAccent, g*mask())) + dither(), 1.0);
}`;

interface Prog {
  p: WebGLProgram;
  u: (name: string) => WebGLUniformLocation | null;
}
type Uniforms = Record<string, number | number[] | Float32Array>;

/** Many copies of one mesh. Scenes write instances with `put`, then draw. */
export class Batch {
  data: Float32Array;
  count = 0;
  vao: WebGLVertexArrayObject;
  buf: WebGLBuffer;
  indices: number;
  constructor(private gl: WebGL2RenderingContext, geo: Geo, readonly max: number) {
    this.data = new Float32Array(max * STRIDE);
    this.indices = geo.index.length;
    this.vao = gl.createVertexArray()!;
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, geo.verts, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geo.index, gl.STATIC_DRAW);
    this.buf = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW);
    let off = 0;
    [3, 3, 4, 4, 1].forEach((size, k) => {
      gl.enableVertexAttribArray(2 + k);
      gl.vertexAttribPointer(2 + k, size, gl.FLOAT, false, STRIDE * 4, off);
      gl.vertexAttribDivisor(2 + k, 1);
      off += size * 4;
    });
    gl.bindVertexArray(null);
  }
  reset(): this {
    this.count = 0;
    return this;
  }
  put(x: number, y: number, z: number, sx: number, sy: number, sz: number, q: ArrayLike<number>, c: RGB, emit = 0, gloss = 0.3): void {
    if (this.count >= this.max) return;
    const o = this.count++ * STRIDE, d = this.data;
    d[o] = x; d[o + 1] = y; d[o + 2] = z;
    d[o + 3] = sx; d[o + 4] = sy; d[o + 5] = sz;
    d[o + 6] = q[0]!; d[o + 7] = q[1]!; d[o + 8] = q[2]!; d[o + 9] = q[3]!;
    d[o + 10] = c[0]; d[o + 11] = c[1]; d[o + 12] = c[2];
    d[o + 13] = emit; d[o + 14] = gloss;
  }
}

export class Renderer {
  private lit: Prog;
  private shadow: Prog;
  private sky: Prog;
  private skyVao: WebGLVertexArrayObject;
  private vaos: Batch[] = [];
  constructor(readonly gl: WebGL2RenderingContext) {
    this.lit = this.program(VS, FS);
    this.shadow = this.program(VS, FS_SHADOW);
    this.sky = this.program(VS_SKY, FS_SKY);
    this.skyVao = gl.createVertexArray()!;
    gl.enable(gl.DEPTH_TEST);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  }
  private program(vs: string, fs: string): Prog {
    const gl = this.gl, p = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(p, s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p) ?? 'link');
    const cache = new Map<string, WebGLUniformLocation | null>();
    return { p, u: (n) => (cache.has(n) ? cache.get(n)! : (cache.set(n, gl.getUniformLocation(p, n)), cache.get(n)!)) };
  }
  batch(geo: Geo, max: number): Batch {
    const b = new Batch(this.gl, geo, max);
    this.vaos.push(b);
    return b;
  }
  /** Frees every mesh of the scene that is being replaced. */
  freeBatches(): void {
    const gl = this.gl;
    for (const b of this.vaos) {
      gl.bindVertexArray(b.vao);
      const bufs = new Set<WebGLBuffer>([gl.getVertexAttrib(0, gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING), gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING), b.buf]);
      gl.bindVertexArray(null);
      gl.deleteVertexArray(b.vao);
      bufs.forEach((x) => gl.deleteBuffer(x));
    }
    this.vaos = [];
  }
  private set(prog: Prog, us: Uniforms): void {
    const gl = this.gl;
    for (const [k, v] of Object.entries(us)) {
      const l = prog.u(k);
      if (!l) continue;
      if (typeof v === 'number') gl.uniform1f(l, v);
      else if (v.length === 16) gl.uniformMatrix4fv(l, false, v);
      else if (v.length === 2) gl.uniform2fv(l, v);
      else if (v.length === 3) gl.uniform3fv(l, v);
      else gl.uniform4fv(l, v);
    }
  }
  begin(us: Uniforms): void {
    const gl = this.gl;
    for (const p of [this.sky, this.lit, this.shadow]) {
      gl.useProgram(p.p);
      this.set(p, us);
    }
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.depthMask(false);
    gl.useProgram(this.sky.p);
    gl.bindVertexArray(this.skyVao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.depthMask(true);
  }
  draw(b: Batch, opts: { alpha?: number; engrave?: number; sweep?: number; shadow?: boolean } = {}): void {
    if (!b.count) return;
    const gl = this.gl, prog = opts.shadow ? this.shadow : this.lit, blend = !!opts.shadow || (opts.alpha ?? 1) < 1;
    gl.useProgram(prog.p);
    if (!opts.shadow) this.set(prog, { uAlpha: opts.alpha ?? 1, uEngrave: opts.engrave ?? 0, uSweep: opts.sweep ?? 0 });
    if (blend) gl.enable(gl.BLEND);
    else gl.disable(gl.BLEND);
    gl.depthMask(!opts.shadow);
    gl.bindVertexArray(b.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, b.buf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, b.data, 0, b.count * STRIDE);
    gl.drawElementsInstanced(gl.TRIANGLES, b.indices, gl.UNSIGNED_SHORT, 0, b.count);
    gl.depthMask(true);
  }
}
