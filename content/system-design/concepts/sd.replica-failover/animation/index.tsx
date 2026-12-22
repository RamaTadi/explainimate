import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.replica-failover',
  title: 'Failover and split brain',
  assumes: 'a database with one leader and asynchronous followers',
  chapters: [{ slug: 'the-leader-dies', title: 'The leader dies', load: () => import('./chapters/01-the-leader-dies') }],
});
