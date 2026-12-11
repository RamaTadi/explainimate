import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.best-avg-worst-case',
  title: 'Best, average and worst case',
  assumes: 'what Big-O means; Python lists and loops',
  chapters: [{ slug: 'where-is-the-target', title: 'Where is the target?', load: () => import('./chapters/01-where-is-the-target') }],
});
