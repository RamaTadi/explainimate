import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.what-is-python',
  title: "What Python is and how a program runs",
  assumes: 'Python 3',
  chapters: [{ slug: 'how-a-program-runs', title: "How a Python program runs", load: () => import('./chapters/01-how-a-program-runs') }],
});
