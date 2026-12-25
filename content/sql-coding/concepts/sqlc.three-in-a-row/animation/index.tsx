import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.three-in-a-row',
  title: "Find numbers that appear at least three times in a row",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'walkthrough', title: "Find numbers that appear at least three times in a row", load: () => import('./chapters/01-walkthrough') }],
});
