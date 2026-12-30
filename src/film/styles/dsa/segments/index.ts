import type { SegmentEntry, SegmentMeta, SegmentScene } from '../segment';
import { stub } from './stub/meta';

/* The film, in order. ONE LINE PER TOPIC: to replace a stub, change only its own line, copying the shape of `ram`.
   The meta is imported up front (times and notes); the scene is a dynamic import that loads just before it plays. */

const real = (meta: SegmentMeta, load: () => Promise<{ scene: SegmentScene }>): SegmentEntry => ({ meta, load });

import { meta as m01 } from './ram/meta'; const s01 = real(m01, () => import('./ram/scene'));
import { meta as m02 } from './static-array/meta'; const s02 = real(m02, () => import('./static-array/scene'));
import { meta as m03 } from './dynamic-array/meta'; const s03 = real(m03, () => import('./dynamic-array/scene'));
import { meta as m04 } from './stacks/meta'; const s04 = real(m04, () => import('./stacks/scene'));
import { meta as m05 } from './singly-linked-list/meta'; const s05 = real(m05, () => import('./singly-linked-list/scene'));
import { meta as m06 } from './doubly-linked-list/meta'; const s06 = real(m06, () => import('./doubly-linked-list/scene'));
import { meta as m07 } from './queues/meta'; const s07 = real(m07, () => import('./queues/scene'));
import { meta as m08 } from './factorial/meta'; const s08 = real(m08, () => import('./factorial/scene'));
import { meta as m09 } from './fibonacci/meta'; const s09 = real(m09, () => import('./fibonacci/scene'));
import { meta as m10 } from './insertion-sort/meta'; const s10 = real(m10, () => import('./insertion-sort/scene'));
import { meta as m11 } from './merge-sort/meta'; const s11 = real(m11, () => import('./merge-sort/scene'));
import { meta as m12 } from './quick-sort/meta'; const s12 = real(m12, () => import('./quick-sort/scene'));
import { meta as m13 } from './bucket-sort/meta'; const s13 = real(m13, () => import('./bucket-sort/scene'));
import { meta as m14 } from './binary-search-array/meta'; const s14 = real(m14, () => import('./binary-search-array/scene'));
import { meta as m15 } from './binary-search-range/meta'; const s15 = real(m15, () => import('./binary-search-range/scene'));
import { meta as m16 } from './binary-tree/meta'; const s16 = real(m16, () => import('./binary-tree/scene'));
import { meta as m17 } from './binary-search-tree/meta'; const s17 = real(m17, () => import('./binary-search-tree/scene'));
import { meta as m18 } from './bst-insert-remove/meta'; const s18 = real(m18, () => import('./bst-insert-remove/scene'));
import { meta as m19 } from './depth-first-search/meta'; const s19 = real(m19, () => import('./depth-first-search/scene'));
import { meta as m20 } from './breadth-first-search/meta'; const s20 = real(m20, () => import('./breadth-first-search/scene'));
import { meta as m21 } from './bst-sets-maps/meta'; const s21 = real(m21, () => import('./bst-sets-maps/scene'));
import { meta as m22 } from './backtracking-tree-maze/meta'; const s22 = real(m22, () => import('./backtracking-tree-maze/scene'));
import { meta as m23 } from './heap-priority-queue/meta'; const s23 = real(m23, () => import('./heap-priority-queue/scene'));
import { meta as m24 } from './heap-push-pop/meta'; const s24 = real(m24, () => import('./heap-push-pop/scene'));
import { meta as m25 } from './heapify/meta'; const s25 = real(m25, () => import('./heapify/scene'));
import { meta as m26 } from './hash-usage/meta'; const s26 = real(m26, () => import('./hash-usage/scene'));
import { meta as m27 } from './hash-implementation/meta'; const s27 = real(m27, () => import('./hash-implementation/scene'));
import { meta as m28 } from './intro-graphs/meta'; const s28 = real(m28, () => import('./intro-graphs/scene'));
import { meta as m29 } from './matrix-dfs/meta'; const s29 = real(m29, () => import('./matrix-dfs/scene'));
import { meta as m30 } from './matrix-bfs/meta'; const s30 = real(m30, () => import('./matrix-bfs/scene'));
import { meta as m31 } from './adjacency-list/meta'; const s31 = real(m31, () => import('./adjacency-list/scene'));
import { meta as m32 } from './dynamic-programming/meta'; const s32 = real(m32, () => import('./dynamic-programming/scene'));
import { meta as m33 } from './dp-1d/meta'; const s33 = real(m33, () => import('./dp-1d/scene'));
import { meta as m34 } from './dp-2d/meta'; const s34 = real(m34, () => import('./dp-2d/scene'));
import { meta as m35 } from './bit-manipulation/meta'; const s35 = real(m35, () => import('./bit-manipulation/scene'));
import { meta as m36 } from './bit-operations/meta'; const s36 = real(m36, () => import('./bit-operations/scene'));

export const SEGMENTS: SegmentEntry[] = [
  s01, s02, s03, s04, s05, s06, s07, s08, s09, s10, s11, s12, s13, s14, s15, s16, s17, s18,
  s19, s20, s21, s22, s23, s24, s25, s26, s27, s28, s29, s30, s31, s32, s33, s34, s35, s36,
];
