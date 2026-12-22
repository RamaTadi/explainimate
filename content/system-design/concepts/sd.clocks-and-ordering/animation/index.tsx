import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.clocks-and-ordering',
  title: 'Clocks and ordering of events',
  assumes: 'Python 3 for the Lamport clock example',
  chapters: [{ slug: 'counters-not-clocks', title: 'Counters, not clocks', load: () => import('./chapters/01-counters-not-clocks') }],
});
