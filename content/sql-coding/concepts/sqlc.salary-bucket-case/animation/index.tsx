import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.salary-bucket-case',
  title: "Label each employee's salary as Low, Medium or High",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'walkthrough', title: "Label each employee's salary as Low, Medium or High", load: () => import('./chapters/01-walkthrough') }],
});
