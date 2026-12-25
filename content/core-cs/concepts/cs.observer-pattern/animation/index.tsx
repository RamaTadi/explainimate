import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.observer-pattern',
  title: 'Observer',
  assumes: 'Python 3 classes and functions',
  chapters: [{ slug: 'notify-subscribers', title: 'Notify every subscriber', load: () => import('./chapters/01-notify-subscribers') }],
});
