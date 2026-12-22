import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.replication-lag',
  title: 'Replication lag and read-your-writes',
  assumes: 'a database with one leader and asynchronous followers',
  chapters: [{ slug: 'my-edit-vanished', title: 'Where did my edit go?', load: () => import('./chapters/01-my-edit-vanished') }],
});
