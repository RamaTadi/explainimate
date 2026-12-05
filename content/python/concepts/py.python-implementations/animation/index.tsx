import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.python-implementations',
  title: 'CPython vs other implementations',
  assumes: 'Python 3',
  chapters: [{ slug: 'same-code-different-routes', title: 'Same code, different routes', load: () => import('./chapters/01-same-code-different-routes') }],
});
