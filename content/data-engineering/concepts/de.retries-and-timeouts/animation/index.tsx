import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.retries-and-timeouts',
  title: 'Retries, backoff and timeouts',
  assumes: 'Python 3 and any database',
  chapters: [{ slug: 'retry-safely', title: 'Retry safely', load: () => import('./chapters/01-retry-safely') }],
});
