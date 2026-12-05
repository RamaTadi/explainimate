import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.memory-management-intro',
  title: 'How Python manages memory',
  assumes: 'Python 3',
  chapters: [{ slug: 'the-private-heap', title: 'The private heap', load: () => import('./chapters/01-the-private-heap') }],
});
