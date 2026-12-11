import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.frequency-counting',
  title: 'Frequency counting (and a 26-slot count array)',
  assumes: 'Python 3; how a hash map stores and finds keys',
  chapters: [{ slug: 'count-then-ask', title: 'Count, then ask', load: () => import('./chapters/01-count-then-ask') }],
});
