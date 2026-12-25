import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.b-tree-vs-b-plus-tree',
  title: 'B-tree vs B+ tree',
  assumes: 'disk-based database indexes',
  chapters: [{ slug: 'leaves-linked', title: 'Data in the leaves, leaves linked', load: () => import('./chapters/01-leaves-linked') }],
});
