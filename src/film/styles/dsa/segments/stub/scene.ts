import * as THREE from 'three';
import { playBeats, type Beat } from '../../beats';
import { bounce, C, lerp, outCubic, seg } from '../../ease';
import { link, type Kit } from '../../kit';
import { edge, node } from '../../pieces';
import type { SegmentScene } from '../../segment';

function site(k: Kit): Beat {
  const g = new THREE.Group();
  const sign = k.plaque('soon', 'under construction', C.ochre);
  sign.position.set(-3.6, 0, 1.6);
  sign.rotation.y = 0.12;
  const at = [[4.4, 7.4, -1], [2, 4.4, -1], [6.8, 4.4, -1]].map((p) => new THREE.Vector3(...p));
  const nodes = ['a', 'b', 'c'].map((s, i) => { const n = node(k, s, [C.teal, C.rust, C.plum][i]!); g.add(n.g); return n; });
  const rods = [1, 2].map(() => { const r = edge(k); g.add(r); return r; });
  const bricks = [0, 1, 2, 3].map((i) => { const b = k.box(2.6, 1.2, 1.8, [C.sage, C.blush, C.rust, C.teal][i]!); g.add(b); return b; });
  g.add(sign);
  return {
    from: 0, to: 5, g,
    focus: () => null,
    update(t) {
      sign.position.y = lerp(-5, 0, bounce(seg(t, 0.2, 1)));
      nodes.forEach((n, i) => n.g.position.copy(at[i]!).add(new THREE.Vector3(0, Math.sin(t * 2 + i) * 0.1, 0)));
      rods.forEach((r, i) => link(r, at[0]!, at[i + 1]!, outCubic(seg(t, 0.4, 1.2))));
      bricks.forEach((b, i) => {
        const a = 1 + i * 0.7;
        b.visible = t > a;
        b.position.set(3 + (i % 2) * 2.8, lerp(11, 0.62 + Math.floor(i / 2) * 1.22, bounce(seg(t, a, a + 0.6))), 1.4);
      });
    },
  };
}

export const scene: SegmentScene = {
  program: [], titles: [], captions: [],
  shots: [[0, 0, 1, 3.6, 0, 16, 16, 34], [5, 0, 1, 3.6, 0, -4, 18, 34]],
  build: (ctx) => playBeats(ctx, [site]),
};
