import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.hot-shards',
  title: 'Hot shards and skew',
  assumes: 'a database sharded by a hashed key',
  chapters: [{ slug: 'the-celebrity-key', title: 'The celebrity key', load: () => import('./chapters/01-the-celebrity-key') }],
});
