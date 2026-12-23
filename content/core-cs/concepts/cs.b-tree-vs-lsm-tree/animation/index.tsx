import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.b-tree-vs-lsm-tree',
  title: 'B-tree vs LSM-tree storage engines',
  assumes: 'disk-based database storage engines',
  chapters: [{ slug: 'in-place-vs-append', title: 'Update in place, or append and merge', load: () => import('./chapters/01-in-place-vs-append') }],
});
