import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.garbage-collection-cycles',
  title: "Garbage collector and reference cycles",
  assumes: 'Python 3',
  chapters: [{ slug: 'cycles-and-collector', title: "Cycles and the garbage collector", load: () => import('./chapters/01-cycles-and-collector') }],
});
