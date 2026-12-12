import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.dp-bitmask',
  title: 'Bitmask DP',
  assumes: 'Python 3; DP states and transitions, bitwise operators',
  chapters: [{ slug: 'visited-set-as-bits', title: 'The visited set as bits', load: () => import('./chapters/01-visited-set-as-bits') }],
});
