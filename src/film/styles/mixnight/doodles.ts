import type * as THREE from 'three';
import type { Kit } from './kit';
import { C, type Pen, type Pt } from './pen';

/* Chalk drawings lying on the floor around each stop. 32 px per world unit, origin at the decal's centre. */

const U = 32;
const star = (p: Pen, x: number, y: number, r: number, c: string = C.hiYellow) => {
  const pts: Pt[] = Array.from({ length: 11 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.45 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; });
  p.poly(pts, { c, w: 5 });
};
const spiral = (p: Pen, x: number, y: number, r: number, c: string) => p.curve(Array.from({ length: 18 }, (_, i) => [x + Math.cos(i * 0.8) * r * (i / 17), y + Math.sin(i * 0.8) * r * (i / 17)] as Pt), { c, w: 5 });
const spark = (p: Pen, x: number, y: number, r: number, c: string) => { for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4; p.line(x - Math.cos(a) * r, y - Math.sin(a) * r, x + Math.cos(a) * r, y + Math.sin(a) * r, { c, w: 5, seed: i }); } };
/** Rough rounded frame with dashes, like tape marks on a stage. */
const mat = (p: Pen, w: number, d: number, c: string) => p.rect((-w / 2) * U, (-d / 2) * U, w * U, d * U, { c, w: 7, r: 50, amp: 5, seed: w });
const note = (p: Pen, s: string, x: number, y: number, c: string, size = 58) => p.text(s, x, y, size, { c, align: 'c', w: 6.5 });

type Draw = { w: number; d: number; x?: number; z?: number; f: (p: Pen) => void };
const SET: Draw[] = [
  { w: 34, d: 15, x: 0, z: 1.5, f: (p) => { p.curve([[-150, 170], [0, 205], [130, 160]], { c: C.blue, w: 6 }); p.curve([[215, 165], [320, 200], [410, 155]], { c: C.amber, w: 6 }); star(p, -470, 185, 32); star(p, 500, 170, 24, C.hiPink); spark(p, -30, -200, 26, C.hiGreen); } },
  { w: 40, d: 12, x: 6, z: 3, f: (p) => { p.arrow([[-560, 50], [-200, 62], [130, 50]], { c: C.purple, w: 7, head: 34 }); note(p, 'addresses count up', 370, 72, C.purple); } },
  { w: 26, d: 15, z: 1, f: (p) => { mat(p, 24, 11, C.soft); star(p, -340, 205, 26); spark(p, 350, 200, 24, C.hiBlue); } },
  { w: 28, d: 15, z: 0.4, f: (p) => { mat(p, 25, 12.5, C.soft); spiral(p, -400, 215, 24, C.green); star(p, 410, 218, 22); } },
  { w: 34, d: 14, x: -1, z: 0, f: (p) => { note(p, 'anywhere in memory', -90, 185, C.soft); star(p, 500, 60, 24); star(p, -120, 130, 18, C.hiPurple); spark(p, 330, 110, 20, C.hiBlue); } },
  { w: 18, d: 13, x: -2.2, z: 1, f: (p) => { p.circle(-90, -30, 160, { c: C.soft, w: 7 }, 118); star(p, 210, -120, 24); spiral(p, 200, 170, 24, C.amber); } },
  { w: 30, d: 13, x: 1.6, z: 2.4, f: (p) => { p.curve([[-430, 100], [-260, 150], [-90, 100]], { c: C.purple, w: 6 }); p.curve([[-40, 90], [160, 122], [420, 84]], { c: C.blue, w: 6 }); star(p, -440, -60, 24); spark(p, 10, 170, 20, C.hiGreen); } },
  { w: 30, d: 17, z: 0, f: (p) => { p.circle(0, 0, 440, { c: C.soft, w: 7 }, 232); star(p, -440, 220, 26); star(p, 440, -210, 22, C.hiPink); } },
  { w: 30, d: 10, x: 8, z: 3, f: (p) => { p.arrow([[-420, 40], [-200, 52], [-10, 38]], { c: C.soft, w: 7, head: 30 }); note(p, 'more data', -220, 116, C.soft, 62); star(p, 420, 60, 24); } },
];
export const floorDrawings = (k: Kit): THREE.Mesh[] => SET.map((s) => {
  const m = k.decal(s.w, s.d, s.f, 0.55);
  m.position.x = s.x ?? 0;
  m.position.z = s.z ?? 0;
  return m;
});
