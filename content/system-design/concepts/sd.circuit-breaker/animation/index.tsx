import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.circuit-breaker',
  title: 'Circuit breaker',
  assumes: 'timeouts and retries between services',
  chapters: [{ slug: 'closed-open-half-open', title: 'Closed, open, half-open', load: () => import('./chapters/01-closed-open-half-open') }],
});
