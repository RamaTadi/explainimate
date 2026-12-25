import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.sharding',
  title: 'Sharding',
  assumes: 'a relational or key-value database',
  chapters: [{ slug: 'split-the-table', title: 'Split one table across servers', load: () => import('./chapters/01-split-the-table') }],
});
