import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.dead-letter-queue',
  title: 'Dead-letter queues and poison messages',
  assumes: 'Python 3 and any messaging system',
  chapters: [{ slug: 'park-the-poison', title: 'Park the poison message', load: () => import('./chapters/01-park-the-poison') }],
});
