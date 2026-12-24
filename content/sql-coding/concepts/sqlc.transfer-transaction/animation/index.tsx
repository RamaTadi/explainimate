import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.transfer-transaction',
  title: "Transfer money between two accounts safely",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'walkthrough', title: "Transfer money between two accounts safely", load: () => import('./chapters/01-walkthrough') }],
});
