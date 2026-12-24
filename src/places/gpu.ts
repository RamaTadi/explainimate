/** The only file here that talks to WebGL: programs, meshes, textures and the water mirror. */
import { LATTICE, mix, rand } from './noise';

export type Values = Record<string, number | readonly number[] | Float32Array>;
export interface Prog {
  p: WebGLProgram;
  u: [string, WebGLUniformLocation, number][];
}
export interface Mesh {
  draw(): void;
}

/** Texture units. */
const NOISE = 0, MIRROR = 1, ROCK = 2, LEAF = 3;

/** What every place shares: the noise and relief textures and the mirror. */
export class Gpu {
  private noise: WebGLTexture;
  private baked = new Set<number>();
  private mir: { w: number; h: number; tex: WebGLTexture; fb: WebGLFramebuffer; rb: WebGLRenderbuffer } | null = null;
  constructor(readonly gl: WebGL2RenderingContext) {
    this.noise = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, this.noise);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 256, 256, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array(LATTICE.map((x) => x * 255)));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
  }

  /** Points the samplers at their textures. Call once per frame. */
  bind(): Values {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.noise);
    return { uN: NOISE, uMir: MIRROR, uRock: ROCK, uLeaf: LEAF };
  }

  /** Tiling relief: red and green hold the slope, blue the height. Baked on first use. */
  relief(kind: 'rock' | 'leaf'): void {
    const unit = kind === 'rock' ? ROCK : LEAF;
    if (this.baked.has(unit)) return;
    this.baked.add(unit);
    const { gl } = this, T = 512, amp = kind === 'rock' ? 9 : 5, f = kind === 'rock' ? rockHeight : leafHeight();
    const h = new Float32Array(T * T), d = new Uint8Array(T * T * 4);
    for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) h[j * T + i] = f(i / T, j / T);
    const at = (a: number, b: number) => h[((b + T) % T) * T + ((a + T) % T)]!;
    const c = (v: number) => Math.max(0, Math.min(255, 127.5 + v * amp * 127.5));
    for (let j = 0; j < T; j++)
      for (let i = 0; i < T; i++) {
        const q = (j * T + i) * 4;
        d[q] = c(at(i + 1, j) - at(i - 1, j));
        d[q + 1] = c(at(i, j + 1) - at(i, j - 1));
        d[q + 2] = Math.min(255, at(i, j) * 255);
        d[q + 3] = 255;
      }
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, T, T, 0, gl.RGBA, gl.UNSIGNED_BYTE, d);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.activeTexture(gl.TEXTURE0);
  }

  use(pr: Prog, vals: Values): void {
    const gl = this.gl;
    gl.useProgram(pr.p);
    for (const [name, l, t] of pr.u) {
      const v = vals[name];
      if (v === undefined) continue;
      if (typeof v === 'number') t === gl.FLOAT ? gl.uniform1f(l, v) : gl.uniform1i(l, v);
      else if (t === gl.FLOAT_VEC2) gl.uniform2fv(l, v);
      else if (t === gl.FLOAT_VEC3) gl.uniform3fv(l, v);
      else if (t === gl.FLOAT_VEC4) gl.uniform4fv(l, v);
      else if (t === gl.FLOAT_MAT4) gl.uniformMatrix4fv(l, false, v);
      else gl.uniformMatrix3fv(l, false, v);
    }
  }

  /** Aim drawing at the mirror picture (kept at half size) or back at the screen. */
  target(to: 'mirror' | 'screen', w: number, h: number): void {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, to === 'mirror' ? this.mirror(w, h) : null);
    gl.viewport(0, 0, w, h);
    gl.depthMask(true);
    gl.clear(gl.DEPTH_BUFFER_BIT);
  }
  bindMirror(): void {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.mir?.tex ?? null);
    gl.activeTexture(gl.TEXTURE0);
  }
  private mirror(w: number, h: number): WebGLFramebuffer {
    const { gl, mir } = this;
    // The mirror must not be readable while it is being drawn.
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, null);
    if (mir && mir.w === w && mir.h === h) {
      gl.activeTexture(gl.TEXTURE0);
      return mir.fb;
    }
    if (mir) {
      gl.deleteFramebuffer(mir.fb);
      gl.deleteTexture(mir.tex);
      gl.deleteRenderbuffer(mir.rb);
    }
    const tex = gl.createTexture()!, fb = gl.createFramebuffer()!, rb = gl.createRenderbuffer()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
    this.mir = { w, h, tex, fb, rb };
    return fb;
  }
}

/** Everything one place creates, so that leaving it frees all of it. */
export class Kit {
  private progs: WebGLProgram[] = [];
  private vaos: WebGLVertexArrayObject[] = [];
  private bufs: WebGLBuffer[] = [];
  constructor(readonly gpu: Gpu) {}

  program(vs: string, fs: string): Prog {
    const gl = this.gpu.gl, p = gl.createProgram()!;
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const x = gl.createShader(t)!;
      gl.shaderSource(x, s);
      gl.compileShader(x);
      if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(x) ?? 'shader');
      gl.attachShader(p, x);
      gl.deleteShader(x);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p) ?? 'link');
    this.progs.push(p);
    const u: Prog['u'] = [];
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number; i < n; i++) {
      const a = gl.getActiveUniform(p, i)!, l = gl.getUniformLocation(p, a.name);
      if (l) u.push([a.name.replace('[0]', ''), l, a.type]);
    }
    return { p, u };
  }

  /**
   * `sizes` lists the numbers per attribute. With `copies`, the mesh is drawn once per
   * copy and `copySizes` describes the per-copy attributes, which follow the mesh's own.
   */
  mesh(data: number[] | Float32Array, sizes: number[], opts: { index?: number[]; mode?: 'lines' | 'points'; copies?: number[]; copySizes?: number[] } = {}): Mesh {
    const gl = this.gpu.gl, vao = gl.createVertexArray()!;
    this.vaos.push(vao);
    gl.bindVertexArray(vao);
    let slot = 0;
    const attach = (d: number[] | Float32Array, sz: number[], divisor: number) => {
      const b = gl.createBuffer()!, stride = sz.reduce((a, c) => a + c, 0) * 4;
      this.bufs.push(b);
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, d instanceof Float32Array ? d : new Float32Array(d), gl.STATIC_DRAW);
      let off = 0;
      for (const s of sz) {
        gl.enableVertexAttribArray(slot);
        gl.vertexAttribPointer(slot, s, gl.FLOAT, false, stride, off);
        gl.vertexAttribDivisor(slot, divisor);
        slot++;
        off += s * 4;
      }
      return d.length / (stride / 4);
    };
    const count = attach(data, sizes, 0), n = opts.copies ? attach(opts.copies, opts.copySizes ?? [4], 1) : 0;
    const ix = opts.index?.length ?? 0;
    if (opts.index) {
      const b = gl.createBuffer()!;
      this.bufs.push(b);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(opts.index), gl.STATIC_DRAW);
    }
    gl.bindVertexArray(null);
    const mode = opts.mode === 'lines' ? gl.LINES : opts.mode === 'points' ? gl.POINTS : gl.TRIANGLES;
    return {
      draw() {
        gl.bindVertexArray(vao);
        if (ix) opts.copies ? gl.drawElementsInstanced(mode, ix, gl.UNSIGNED_INT, 0, n) : gl.drawElements(mode, ix, gl.UNSIGNED_INT, 0);
        else opts.copies ? gl.drawArraysInstanced(mode, 0, count, n) : gl.drawArrays(mode, 0, count);
      },
    };
  }

  free(): void {
    const gl = this.gpu.gl;
    this.vaos.forEach((x) => gl.deleteVertexArray(x));
    this.bufs.forEach((x) => gl.deleteBuffer(x));
    this.progs.forEach((x) => gl.deleteProgram(x));
  }
}

function tile(x: number, y: number, per: number): number {
  x *= per;
  y *= per;
  const i = Math.floor(x), j = Math.floor(y);
  let f = x - i, g = y - j;
  f = f * f * (3 - 2 * f);
  g = g * g * (3 - 2 * g);
  const L = (a: number, b: number) => LATTICE[((b % per) * 71 + (a % per) + per * 1013) & 65535]!;
  return mix(mix(L(i, j), L(i + 1, j), f), mix(L(i, j + 1), L(i + 1, j + 1), f), g);
}
function rockHeight(x: number, y: number): number {
  let s = 0, a = 0.5;
  for (let p = 5; p < 200; p *= 2) {
    s += a * (1 - Math.abs(tile(x, y, p) * 2 - 1));
    a *= 0.52;
  }
  return s * 0.95;
}
/** Rounded tree crowns packed side by side. */
function leafHeight(): (x: number, y: number) => number {
  const C = 22, r = rand(19), seeds = Array.from({ length: C * C }, () => [r(), r(), 0.7 + r() * 0.5] as const);
  return (x, y) => {
    const u = x * C, v = y * C, i = Math.floor(u), j = Math.floor(v);
    let top = 0;
    for (let b = -1; b < 2; b++)
      for (let a = -1; a < 2; a++) {
        const q = seeds[((j + b + C) % C) * C + ((i + a + C) % C)]!, dx = i + a + q[0] - u, dy = j + b + q[1] - v;
        const e = 1 - (dx * dx + dy * dy) / (q[2] * q[2]);
        if (e > 0) top = Math.max(top, Math.sqrt(e) * q[2] * 0.72);
      }
    return top * 0.86 + tile(x, y, 64) * 0.09 + tile(x, y, 128) * 0.05;
  };
}
