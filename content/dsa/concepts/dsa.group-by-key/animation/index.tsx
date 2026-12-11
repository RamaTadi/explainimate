import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.group-by-key',
  title: 'Grouping by a canonical key',
  assumes: 'Python 3; how a hash map stores and finds keys',
  chapters: [{ slug: 'same-key-same-group', title: 'Same key, same group', load: () => import('./chapters/01-same-key-same-group') }],
});
