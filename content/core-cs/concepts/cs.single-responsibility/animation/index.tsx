import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.single-responsibility',
  title: 'S: Single responsibility',
  assumes: 'Python 3 classes',
  chapters: [{ slug: 'one-reason-to-change', title: 'One reason to change', load: () => import('./chapters/01-one-reason-to-change') }],
});
