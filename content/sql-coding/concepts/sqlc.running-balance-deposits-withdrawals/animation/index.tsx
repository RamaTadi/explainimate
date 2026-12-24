import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.running-balance-deposits-withdrawals',
  title: "Account balance after every deposit and withdrawal",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'walkthrough', title: "Account balance after every deposit and withdrawal", load: () => import('./chapters/01-walkthrough') }],
});
