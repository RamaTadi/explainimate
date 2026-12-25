import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.sort-stability',
  title: 'Stable sorting and multi-key sorts',
  assumes: 'Python 3',
  chapters: [{ slug: 'ties-keep-their-order', title: 'Ties keep their order', load: () => import('./chapters/01-ties-keep-their-order') }],
});
