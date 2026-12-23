import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.condition-variables-monitors',
  title: 'Condition variables and monitors',
  assumes: 'Python 3 threads',
  chapters: [{ slug: 'wait-notify-recheck', title: 'Wait, notify, check again', load: () => import('./chapters/01-wait-notify-recheck') }],
});
