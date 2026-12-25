import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.super',
  title: 'super()',
  assumes: 'Python 3',
  chapters: [{ slug: 'the-parent-sets-up-first', title: 'The parent sets up first', load: () => import('./chapters/01-the-parent-sets-up-first') }],
});
