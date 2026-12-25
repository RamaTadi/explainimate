import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.serializability-theory',
  title: 'Schedules and serializability',
  assumes: 'database transactions',
  chapters: [{ slug: 'precedence-graph', title: 'Check it with a precedence graph', load: () => import('./chapters/01-precedence-graph') }],
});
