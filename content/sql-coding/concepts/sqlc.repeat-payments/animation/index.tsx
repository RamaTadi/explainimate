import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.repeat-payments',
  title: "Find repeated card payments within 10 minutes",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'walkthrough', title: "Find repeated card payments within 10 minutes", load: () => import('./chapters/01-walkthrough') }],
});
