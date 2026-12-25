import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.greedy-failure-cases',
  title: 'When greedy fails (coin change counterexample)',
  assumes: 'Python 3; greedy algorithms',
  chapters: [{ slug: 'counterexample', title: 'One counterexample is enough', load: () => import('./chapters/01-counterexample') }],
});
