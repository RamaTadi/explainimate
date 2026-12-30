import * as THREE from 'three';
import { cl, mix, rng } from './ease';
import { Kit, NOISE, type P3 } from './kit';
import { buildSites, type Site } from './sites';

const B = [15, 40, 65, 90, 115, 135, 155, 170];
const YAW = [0, 0.55, -0.25, 0.7, -0.1, 0.9, 0.15, -0.6, 0.35];
/** Per-site turn of the sky, so each stop has its own nebula behind it. */
const SKY = [0.2, 1.3, 2.35, 3.2, 4.3, 5.2, 6.1, 7.2, 8.4];

export interface Cosmos { render(t: number, ambient: number): void; resize(w: number, h: number, compact: boolean): void; dispose(): void }

export function createCosmos(canvas: HTMLCanvasElement, reducedMotion: boolean): Cosmos {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // colours are authored as display values
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(39.9, 16 / 9, 0.1, 600), kit = new Kit();

  // --- sky: an equirect nebula rendered once on the GPU, then just sampled.
  const rt = kit.own(new THREE.WebGLRenderTarget(2048, 1024, { type: THREE.HalfFloatType, depthBuffer: false })); rt.texture.wrapS = THREE.RepeatWrapping;
  const bake = kit.own(new THREE.ShaderMaterial({ defines: { OCT: 6 }, depthTest: false,
    vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy*2.,0.,1.); }',
    fragmentShader: NOISE + `varying vec2 u; void main(){ float a=u.x*6.28318, b=(u.y-.5)*3.14159; vec3 d=vec3(cos(b)*sin(a),sin(b),cos(b)*cos(a));
     vec3 w=vec3(fbm(d*2.1+3.),fbm(d*2.1+9.),fbm(d*2.1+21.)); float n=fbm(d*2.4+w*2.2), m=fbm(d*3.6-w*1.7+40.), h=fbm(d*1.3+70.), q=fbm(d*7.+w*3.);
     float cloud=smoothstep(.38,.8,n), wisp=pow(1.-abs(2.*m-1.),7.);
     vec3 c=mix(vec3(.016,.02,.062),vec3(.045,.036,.13),smoothstep(-.8,.8,d.y+h-.4));
     vec3 tint=mix(vec3(.10,.24,.62),vec3(.56,.16,.55),smoothstep(.34,.6,h)); tint=mix(tint,vec3(.08,.46,.5),smoothstep(.55,.74,m)*.7); tint=mix(tint,vec3(.8,.4,.28),smoothstep(.6,.8,q)*.35);
     c+=tint*cloud*(.26+.5*q)*.85+tint*wisp*cloud*.42; c*=1.-.55*smoothstep(.5,.72,fbm(d*3.+w*1.4+90.)); gl_FragColor=vec4(c,1.); }` }));
  const bq = new THREE.Mesh(kit.quad, bake); bq.frustumCulled = false; const bs = new THREE.Scene(); bs.add(bq);
  renderer.setRenderTarget(rt); renderer.render(bs, cam); renderer.setRenderTarget(null);
  const skyM = kit.own(new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { m: { value: rt.texture }, o: { value: 0 }, dim: { value: 1 } },
    vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D m; uniform float o,dim; varying vec3 d; void main(){ vec3 n=normalize(d); vec2 u=vec2(atan(n.x,n.z)/6.28318+o,asin(n.y)/3.14159+.5); vec3 c=textureLod(m,u,0.).rgb*dim;
     c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5)/160.; gl_FragColor=vec4(c,1.); }` }));
  const skyOff = skyM.uniforms.o ?? { value: 0 };
  const sky = kit.mesh(new THREE.SphereGeometry(300, 48, 24), skyM); sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);

  // --- stars: a box of points that wraps around the camera, plus streaks while travelling.
  const r = rng(1), SR = 75, su = { cam: { value: new THREE.Vector3() }, vel: { value: new THREE.Vector3() }, px: { value: 1 }, time: { value: 0 }, sp: { value: 0 } };
  const WRAP = `const float R=${SR.toFixed(1)}; vec3 wrap(vec3 p,vec3 c){ return mod(p-c+R,2.*R)-R+c; }`;
  const p1: number[] = [], c1: number[] = [], z1: number[] = [];
  const tint = [[0.75, 0.85, 1], [1, 0.95, 0.88], [1, 0.8, 0.72], [0.82, 0.78, 1], [0.7, 0.95, 1]];
  for (let i = 0; i < 6500; i++) { p1.push((r() - 0.5) * 2 * SR, (r() - 0.5) * 2 * SR, (r() - 0.5) * 2 * SR); c1.push(...(tint[i % 5] ?? [1, 1, 1])); z1.push(0.17 + Math.pow(r(), 6) * 0.6, r()); }
  const sg = kit.own(new THREE.BufferGeometry()); sg.setAttribute('position', new THREE.Float32BufferAttribute(p1, 3)); sg.setAttribute('col', new THREE.Float32BufferAttribute(c1, 3)); sg.setAttribute('sz', new THREE.Float32BufferAttribute(z1, 2));
  const stars = new THREE.Points(sg, kit.own(new THREE.ShaderMaterial({ uniforms: su, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: WRAP + `uniform vec3 cam; uniform float px,time; attribute vec3 col; attribute vec2 sz; varying vec3 c; void main(){ vec3 p=wrap(position,cam); vec4 mv=viewMatrix*vec4(p,1.); float z=-mv.z; gl_Position=projectionMatrix*mv; gl_PointSize=clamp(sz.x*px/max(z,1.),1.8,px*.02);
     c=col*(1.-smoothstep(R*.7,R,length(p-cam)))*smoothstep(9.,18.,z)*(.62+.38*sin(time*(1.+sz.y*2.5)+sz.y*60.)); }`,
    fragmentShader: 'varying vec3 c; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(c*(exp(-d*d*20.)*1.5)*(1.-smoothstep(.4,.5,d)),1.); }' }))); stars.frustumCulled = false; stars.renderOrder = -5; scene.add(stars);
  const lp: number[] = [], le: number[] = []; for (let i = 0; i < 2600; i++) { const q = [0, 1, 2].map(() => (r() - 0.5) * 2 * SR); lp.push(...q, ...q); le.push(0, 1); }
  const lg = kit.own(new THREE.BufferGeometry()); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); lg.setAttribute('e', new THREE.Float32BufferAttribute(le, 1));
  const streaks = new THREE.LineSegments(lg, kit.own(new THREE.ShaderMaterial({ uniforms: su, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: WRAP + 'uniform vec3 cam,vel; uniform float sp; attribute float e; varying float a; void main(){ vec3 p=wrap(position,cam); a=(1.-e)*sp*(1.-smoothstep(R*.6,R,length(p-cam))); gl_Position=projectionMatrix*viewMatrix*vec4(p+vel*e*.11,1.); }',
    fragmentShader: 'varying float a; void main(){ gl_FragColor=vec4(vec3(.78,.86,1.)*a*1.25,1.); }' }))); streaks.frustumCulled = false; streaks.renderOrder = -5; scene.add(streaks);

  // --- sites laid out along a winding path; each one faces the way the camera arrives.
  const sites = buildSites(kit), at = new THREE.Vector3();
  sites.forEach((s, i) => { const y = YAW[i] ?? 0; if (i) { const p = YAW[i - 1] ?? 0, m = (p + y) / 2; at.add(new THREE.Vector3(-Math.sin(m), 0.12 * (i % 2 ? 1 : -1), -Math.cos(m)).multiplyScalar(150)); } s.group.position.copy(at); s.group.rotation.y = y; s.group.updateMatrixWorld(true); scene.add(s.group); });

  const m4 = new THREE.Matrix4(), up = new THREE.Vector3(0, 1, 0), lv = new THREE.Vector3();
  const local = (s: Site, t: number): { p: P3; l: P3 } => {
    const c = s.cam; let i = 0; while (i < c.length - 2 && t > (c[i + 1]?.[0] ?? 0)) i++;
    const a = c[i] ?? [], b = c[i + 1] ?? a, x = cl((t - (a[0] ?? 0)) / Math.max(0.01, (b[0] ?? 1) - (a[0] ?? 0))), q = x * x * (3 - 2 * x), g = (n: number) => mix(a[n] ?? 0, b[n] ?? 0, q);
    return { p: [g(1), g(2), g(3)], l: [g(4), g(5), g(6)] };
  };
  const pose = (i: number, t: number, p: THREE.Vector3, q: THREE.Quaternion) => {
    const s = sites[i]; if (!s) return; const v = local(s, t), sway = reducedMotion ? 0 : 1;
    p.set(v.p[0] + Math.sin(t * 0.37) * 0.28 * sway, v.p[1] + Math.sin(t * 0.29 + 1) * 0.16 * sway, v.p[2]).applyMatrix4(s.group.matrixWorld); lv.set(...v.l).applyMatrix4(s.group.matrixWorld); q.setFromRotationMatrix(m4.lookAt(p, lv, up));
  };
  const pa = new THREE.Vector3(), pb = new THREE.Vector3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), prev = new THREE.Vector3();
  const LEAD = 1, TAIL = 1.7;
  const camera = (t: number, p: THREE.Vector3, q: THREE.Quaternion) => {
    let i = 0; while (i < B.length && t > (B[i] ?? 0) + TAIL) i++;
    pose(i, t, p, q); const b = B[i]; if (b === undefined || t < b - LEAD) return { i, k: 0 };
    const x = (t - b + LEAD) / (LEAD + TAIL), k = x * x * x * (x * (6 * x - 15) + 10); pose(i + 1, t, pb, qb); p.lerp(pb, k); q.slerp(qb, k); return { i, k };
  };
  let px = 720;
  return {
    render(t, ambient) {
      camera(Math.max(0, t - 0.03), prev, qa); const st = camera(t, pa, qa);
      cam.position.copy(pa); cam.quaternion.copy(qa); sky.position.copy(pa);
      su.vel.value.copy(pa).sub(prev).multiplyScalar(t > 0.03 ? 33 : 0); const speed = su.vel.value.length(); su.sp.value = reducedMotion ? 0 : cl((speed - 12) / 60) * 1; streaks.visible = su.sp.value > 0.01;
      su.cam.value.copy(pa); su.px.value = px; su.time.value = t + ambient; skyOff.value = mix(SKY[st.i] ?? 0, SKY[st.i + 1] ?? 0, st.k) / 6.28318 + t * 0.0004;
      sites.forEach((s, i) => {
        const a = (i === 0 ? 1 : cl((t - s.from - 0.2) / 1.6)) * cl((s.to + (i === 8 ? 0 : -0.5) - t) / 1.2); s.group.visible = a > 0.005; if (!s.group.visible) return; kit.a = a * a * (3 - 2 * a); s.update(t, ambient);
        s.group.traverse((o) => { if (o instanceof THREE.Points) { const u = (o.material as THREE.ShaderMaterial).uniforms.px; if (u) u.value = px; } });
      });
      renderer.render(scene, cam);
    },
    resize(w, h, compact) { const dpr = Math.min(2, window.devicePixelRatio || 1); renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); px = (h * dpr) / 2 / Math.tan((39.9 * Math.PI) / 360); kit.labelScale = compact ? 1.2 : 1; },
    dispose() { kit.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
  };
}
