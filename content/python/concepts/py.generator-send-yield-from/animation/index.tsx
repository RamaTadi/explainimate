import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.generator-send-yield-from',
  title: 'send() and yield from',
  assumes: 'Python 3',
  chapters: [{ slug: 'values-in-and-through', title: 'Values in, and values through', load: () => import('./chapters/01-values-in-and-through') }],
});
