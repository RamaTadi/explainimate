import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.round-robin',
  title: 'Round robin and time quantum',
  assumes: 'a single CPU; jobs arrive together; times in illustrative milliseconds',
  chapters: [{ slug: 'take-turns', title: 'Take turns', load: () => import('./chapters/01-take-turns') }],
});
