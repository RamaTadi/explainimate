import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.strong-vs-eventual-consistency',
  title: 'Strong vs eventual consistency',
  assumes: 'A primary database with read replicas',
  chapters: [{ slug: 'wait-or-catch-up', title: 'Wait, or catch up later', load: () => import('./chapters/01-wait-or-catch-up') }],
});
