import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.prims-algorithm',
  title: "Prim's algorithm",
  assumes: 'Python 3; heaps; minimum spanning trees',
  chapters: [{ slug: 'grow-one-tree', title: 'Grow one tree', load: () => import('./chapters/01-grow-one-tree') }],
});
