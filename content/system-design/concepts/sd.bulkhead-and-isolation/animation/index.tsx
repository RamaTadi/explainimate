import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.bulkhead-and-isolation',
  title: 'Bulkheads and fault isolation',
  assumes: 'worker threads, timeouts and circuit breakers',
  chapters: [{ slug: 'compartments', title: 'Compartments', load: () => import('./chapters/01-compartments') }],
});
