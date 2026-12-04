import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.method-types',
  title: 'Instance, class and static methods',
  assumes: 'Python 3',
  chapters: [{ slug: 'what-the-method-receives', title: 'What the method receives', load: () => import('./chapters/01-what-the-method-receives') }],
});
