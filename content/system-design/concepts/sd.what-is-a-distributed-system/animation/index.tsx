import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.what-is-a-distributed-system',
  title: 'Distributed systems and why they are hard',
  assumes: 'Several servers talking over a network',
  chapters: [{ slug: 'no-reply-means', title: 'What "no reply" means', load: () => import('./chapters/01-no-reply-means') }],
});
