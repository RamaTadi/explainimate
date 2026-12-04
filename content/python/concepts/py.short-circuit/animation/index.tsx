import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.short-circuit',
  title: "Short-circuit evaluation",
  assumes: 'Python 3',
  chapters: [{ slug: 'stop-when-known', title: "Stop when the answer is known", load: () => import('./chapters/01-stop-when-known') }],
});
