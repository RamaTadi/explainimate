import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.two-pointers',
  title: 'Two pointers from both ends',
  assumes: 'array traversal with indices; Python lists and while loops',
  chapters: [{ slug: 'squeeze-inward', title: 'Squeeze inward', load: () => import('./chapters/01-squeeze-inward') }],
});
