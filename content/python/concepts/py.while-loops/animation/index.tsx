import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.while-loops',
  title: "while loops",
  assumes: 'Python 3',
  chapters: [{ slug: 'check-before-every-lap', title: "Check before every lap", load: () => import('./chapters/01-check-before-every-lap') }],
});
