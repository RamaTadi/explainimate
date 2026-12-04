import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.built-in-functions',
  title: "Everyday built-ins: len, abs, round, isinstance, any, all, sum",
  assumes: 'Python 3',
  chapters: [{ slug: 'small-machines', title: "Small ready-made machines", load: () => import('./chapters/01-small-machines') }],
});
