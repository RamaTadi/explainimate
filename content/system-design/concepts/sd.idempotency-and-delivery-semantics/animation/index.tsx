import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.idempotency-and-delivery-semantics',
  title: "Idempotent consumers and deduplication",
  assumes: "Python 3 and a SQL database",
  chapters: [{ slug: 'skip-what-you-have-seen', title: "Skip what you have seen", load: () => import('./chapters/01-skip-what-you-have-seen') }],
});
