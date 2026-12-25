import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.timeouts',
  title: 'Timeouts',
  assumes: 'synchronous calls between services',
  chapters: [{ slug: 'stop-waiting', title: 'Stop waiting', load: () => import('./chapters/01-stop-waiting') }],
});
