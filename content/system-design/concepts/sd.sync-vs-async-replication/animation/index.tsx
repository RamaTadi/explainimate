import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.sync-vs-async-replication',
  title: 'Synchronous vs asynchronous replication',
  assumes: 'a database with one leader and followers',
  chapters: [{ slug: 'when-to-say-ok', title: 'When does the leader say OK?', load: () => import('./chapters/01-when-to-say-ok') }],
});
