import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.builtin-decorators',
  title: '@staticmethod, @property and @lru_cache in use',
  assumes: 'Python 3',
  chapters: [{ slug: 'three-ready-made', title: 'Three ready-made decorators', load: () => import('./chapters/01-three-ready-made') }],
});
