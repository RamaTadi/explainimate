import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.alternate-rows',
  title: "Return every other row of a table",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'walkthrough', title: "Return every other row of a table", load: () => import('./chapters/01-walkthrough') }],
});
