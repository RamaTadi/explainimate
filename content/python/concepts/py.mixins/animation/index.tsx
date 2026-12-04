import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.mixins',
  title: 'Mixins',
  assumes: 'Python 3',
  chapters: [{ slug: 'one-capability-mixed-in', title: 'One capability, mixed in', load: () => import('./chapters/01-one-capability-mixed-in') }],
});
