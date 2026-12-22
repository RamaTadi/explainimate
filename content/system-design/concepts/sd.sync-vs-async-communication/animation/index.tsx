import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.sync-vs-async-communication',
  title: 'Synchronous vs asynchronous communication',
  assumes: 'services talking over a network',
  chapters: [{ slug: 'wait-or-carry-on', title: 'Wait or carry on', load: () => import('./chapters/01-wait-or-carry-on') }],
});
