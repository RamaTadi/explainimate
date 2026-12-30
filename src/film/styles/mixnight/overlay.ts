import { CAPTIONS, type Hue, STICKIES, TITLES } from './code';
import { dockH, dockState, dockUp, drawDock } from './dock';
import { C, clamp, easeOut, H, Pen, rnd, seg, textW, W } from './pen';

const PAPERS: Record<Hue, string> = { Y: '#ffe27a', G: '#a9ecbc', R: '#ffb0a4', B: '#a9d2ff', P: '#d3bbff' };

/** Dust that is rubbed out of the chalk, so lines look like chalk on paper. */
export function makeDust(): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 256;
  const g = cv.getContext('2d')!, im = g.createImageData(256, 256);
  for (let i = 0; i < 65536; i++) { const v = rnd(i * 0.731), u = rnd((i >> 1) * 1.37 + 9); im.data[i * 4 + 3] = v * 0.6 + u * 0.4 > 0.62 ? 120 : v * 26; }
  g.putImageData(im, 0, 0);
  return cv;
}

export type Project = (stop: number, p: [number, number, number], cover: number) => [number, number];
const plain = (s: string) => s.replace(/\[[a-zA-Z]:([^\]]*)\]/g, '$1');
export const captionAt = (t: number) => plain(CAPTIONS.filter((c) => c[0] <= t).pop()?.[1] ?? 'DSA, the big picture');

/** Chalk lettering, notes and the code dock over the 3D world. A pure function of t. */
export function drawOverlay(g: CanvasRenderingContext2D, dust: HTMLCanvasElement, t: number, small: boolean, calm: boolean, project: Project | null) {
  const sx = g.canvas.width / W, sy = g.canvas.height / H;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, g.canvas.width, g.canvas.height);
  g.setTransform(sx, 0, 0, sy, 0, 0);
  g.globalAlpha = 1;
  const pen = new Pen(g, calm ? 0 : Math.floor(t * 5) % 4, calm);
  pen.base = g.getTransform();
  const up = dockUp(t), h = dockH(small), top = H - h * up;
  const s = dockState(t);

  /* ---- chalk ---- */
  const intro = 1 - seg(t, 3.1, 3.7);
  if (intro > 0) pen.group(intro, () => {
    pen.text('DSA,', 74, 270, 168, { p: seg(t, -0.35, 0.65), w: 11, pen: true });
    pen.text('the big picture', 78, 392, 91, { p: seg(t, 0.5, 2), w: 8.4, c: C.amber, pen: true });
    pen.curve([[80, 432], [330, 420], [660, 430]], { c: C.coral, w: 9, p: seg(t, 1.9, 2.4) });
    pen.text('a tour in three minutes', 82, 502, small ? 58 : 46, { p: seg(t, 1.5, 2.7), w: 4.6, c: C.ink });
  });
  for (const [a, b, str] of TITLES) {
    const o = Math.min(1, 1 - seg(t, b - 0.35, b));
    if (t < a || o <= 0) continue;
    const size = small ? 58 : 47, y = small ? 62 : 58, w = textW(str, size);
    pen.group(o, () => {
      pen.text(str, 40, y, size, { p: seg(t, a, a + 0.95), w: small ? 6 : 4.8, pen: true });
      pen.curve([[42, y + 20], [40 + w * 0.5, y + 15], [44 + w, y + 21]], { c: C.coral, w: small ? 6 : 5, p: seg(t, a + 0.8, a + 1.2) });
    });
  }
  // a chalk thread from the running line to the block it touches
  const st = s.step;
  if (st?.to && project && up >= 1) {
    const o = Math.min(seg(t, st.at, st.at + 0.1), 1 - seg(t, st.at + 1.1, st.at + 1.6)) * s.fade;
    if (o > 0) {
      const [u, v] = project(s.page.stop, st.to, h / H);
      const x1 = u * W, y1 = v * H, x0 = small ? 420 : 470, p = easeOut(seg(t, st.at, st.at + 0.4));
      pen.group(o, () => {
        g.setLineDash([13, 11]);
        pen.curve([[x0, top - 2], [x0 + (x1 - x0) * 0.18, top - (top - y1) * 0.42], [x1 + (x0 - x1) * 0.12, y1 + (top - y1) * 0.22], [x1, y1]], { c: s.hue, w: 4, p, seed: 4 });
        g.setLineDash([]);
        pen.circle(x1, y1, small ? 20 : 15, { c: s.hue, w: 4.5, p: seg(t, st.at + 0.3, st.at + 0.6) });
      });
    }
  }
  // rub some dust out of everything drawn so far
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-out'; g.fillStyle = g.createPattern(dust, 'repeat')!; g.fillRect(0, 0, g.canvas.width, g.canvas.height * (top / H)); g.restore();

  /* ---- caption ---- */
  const ci = CAPTIONS.findLastIndex((c) => c[0] <= t), cap = CAPTIONS[ci];
  if (cap) {
    const end = CAPTIONS[ci + 1]?.[0] ?? 999, len = plain(cap[1]).length;
    let size = small ? 55 : 37;
    size = Math.min(size, (size * 1210) / textW(cap[1], size));
    const o = 1 - seg(t, end - 0.2, end - 0.02), y = top - (small ? 26 : 22);
    pen.group(o * up, () => {
      const gr = g.createLinearGradient(0, y - size * 1.7, 0, top);
      gr.addColorStop(0, 'rgba(15,17,33,0)'); gr.addColorStop(0.45, 'rgba(15,17,33,0.78)'); gr.addColorStop(1, 'rgba(15,17,33,0.9)');
      g.fillStyle = gr; g.fillRect(0, y - size * 1.7, W, top - y + size * 1.7);
      pen.text(cap[1], W / 2, y, size, { align: 'c', p: clamp((t - cap[0] + 0.12) / Math.min(0.9, len * 0.017)), w: small ? 5.6 : 3.9 });
    });
  }

  /* ---- sticky notes ---- */
  STICKIES.forEach((k, i) => {
    if (t < k.a || t > k.b) return;
    const inn = seg(t, k.a, k.a + 0.45), o = 1 - seg(t, k.b - 0.3, k.b);
    const w = small ? 330 : 232, hh = small ? 178 : 128, x = W - w - 34, y = small ? 26 : 24;
    pen.group(o, () => pen.sticky(x, y, w, hh, PAPERS[k.hue], inn, (i % 2 ? -0.035 : 0.04) + (calm ? 0 : Math.sin(t * 1.3 + i) * 0.006), () => {
      g.fillStyle = 'rgba(246,238,219,0.5)'; g.save(); g.translate(w / 2, 0); g.rotate(-0.04); g.fillRect(-42, -13, 84, 25); g.restore();
      const fit = (str: string, z: number) => Math.min(z, (z * (w - 34)) / textW(str, z));
      pen.text(k.big, w / 2, small ? 96 : 70, fit(k.big, small ? 84 : 60), { c: C.night, align: 'c', p: seg(t, k.a + 0.25, k.a + 0.7), w: small ? 8.4 : 6.2 });
      pen.text(k.small, w / 2, small ? 150 : 107, fit(k.small, small ? 48 : 32), { c: C.night, align: 'c', p: seg(t, k.a + 0.55, k.a + 1), w: small ? 5 : 3.4 });
    }));
  });

  if (up > 0) drawDock(pen, s, t, top, small);
  pen.drawTips();
}
