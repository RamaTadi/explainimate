import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.dunder-str-repr',
  title: '__str__ vs __repr__',
  assumes: 'Python 3',
  chapters: [{ slug: 'two-ways-to-show-an-object', title: 'Two ways to show an object', load: () => import('./chapters/01-two-ways-to-show-an-object') }],
});
