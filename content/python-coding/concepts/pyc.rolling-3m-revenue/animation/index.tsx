import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.rolling-3m-revenue',
  title: "Monthly revenue with a 3-month rolling average",
  assumes: 'Python 3',
  chapters: [{ slug: 'slide-a-window-over-months', title: "Monthly revenue with a 3-month rolling average", load: () => import('./chapters/01-slide-a-window-over-months') }],
});
