import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.deadlock',
  title: 'Deadlock and its four conditions',
  assumes: 'Python 3 threads',
  chapters: [{ slug: 'waiting-in-a-circle', title: 'Waiting in a circle', load: () => import('./chapters/01-waiting-in-a-circle') }],
});
