import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.ttl-expiry',
  title: 'TTL and expiry',
  assumes: 'A cache in front of a database',
  chapters: [{ slug: 'countdown', title: 'The countdown', load: () => import('./chapters/01-countdown') }],
});
