import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.partition-key-choice',
  title: 'Choosing a shard key and avoiding hot shards',
  assumes: 'a sharded orders table',
  chapters: [{ slug: 'good-key-bad-key', title: 'Good key, bad key', load: () => import('./chapters/01-good-key-bad-key') }],
});
