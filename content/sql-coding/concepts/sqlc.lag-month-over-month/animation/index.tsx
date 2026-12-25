import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.lag-month-over-month',
  title: "Show monthly revenue and the change from the previous month",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'look-one-row-back', title: "Show monthly revenue and the change from the previous month", load: () => import('./chapters/01-look-one-row-back') }],
});
