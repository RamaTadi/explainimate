import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.retries-and-backoff',
  title: 'Retries, backoff and jitter',
  assumes: 'timeouts and idempotent requests',
  chapters: [{ slug: 'spread-the-retries', title: 'Spread the retries', load: () => import('./chapters/01-spread-the-retries') }],
});
