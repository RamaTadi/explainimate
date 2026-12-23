import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.scheduling-goals',
  title: 'Why scheduling and what it optimises',
  assumes: 'a single CPU; times in illustrative milliseconds',
  chapters: [{ slug: 'one-cpu-four-yardsticks', title: 'One CPU, four yardsticks', load: () => import('./chapters/01-one-cpu-four-yardsticks') }],
});
