import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.gil',
  title: "The Global Interpreter Lock (GIL)",
  assumes: 'Python 3',
  chapters: [{ slug: 'one-key-for-threads', title: "One key, many threads", load: () => import('./chapters/01-one-key-for-threads') }],
});
