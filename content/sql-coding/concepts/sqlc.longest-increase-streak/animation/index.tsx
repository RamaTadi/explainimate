import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.longest-increase-streak',
  title: "Find the longest streak of price increases per stock",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'walkthrough', title: "Find the longest streak of price increases per stock", load: () => import('./chapters/01-walkthrough') }],
});
