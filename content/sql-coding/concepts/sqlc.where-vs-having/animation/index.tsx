import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.where-vs-having',
  title: "Find customers with more than 5 orders in a year",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'rows-then-groups', title: "Find customers with more than 5 orders in a year", load: () => import('./chapters/01-rows-then-groups') }],
});
