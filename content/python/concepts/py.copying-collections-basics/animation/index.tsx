import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.copying-collections-basics',
  title: 'Making a copy of a list or dict',
  assumes: 'Python 3',
  chapters: [{ slug: 'alias-or-copy', title: 'Alias or copy?', load: () => import('./chapters/01-alias-or-copy') }],
});
