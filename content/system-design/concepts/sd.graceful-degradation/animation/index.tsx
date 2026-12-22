import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.graceful-degradation',
  title: 'Graceful degradation and bulkheads',
  assumes: 'timeouts and circuit breakers',
  chapters: [{ slug: 'page-still-loads', title: 'The page still loads', load: () => import('./chapters/01-page-still-loads') }],
});
