import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.dataclasses',
  title: 'dataclasses',
  assumes: 'Python 3',
  chapters: [{ slug: 'boilerplate-written-for-you', title: 'Boilerplate written for you', load: () => import('./chapters/01-boilerplate-written-for-you') }],
});
