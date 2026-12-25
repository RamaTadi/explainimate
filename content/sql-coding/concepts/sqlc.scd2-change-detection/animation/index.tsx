import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.scd2-change-detection',
  title: "Find price changes between daily snapshots, and the price on a past date",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'walkthrough', title: "Find price changes between daily snapshots, and the price on a past date", load: () => import('./chapters/01-walkthrough') }],
});
