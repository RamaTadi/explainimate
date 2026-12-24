import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.max-subarray-k',
  title: "Largest sum of k neighbouring numbers",
  assumes: 'Python 3',
  chapters: [{ slug: 'slide-the-window', title: "Slide a window instead of adding again", load: () => import('./chapters/01-slide-the-window') }],
});
