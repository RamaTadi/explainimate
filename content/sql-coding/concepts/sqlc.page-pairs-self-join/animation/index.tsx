import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.page-pairs-self-join',
  title: "List pairs of pages linked by a referral",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'one-table-two-roles', title: "List pairs of pages linked by a referral", load: () => import('./chapters/01-one-table-two-roles') }],
});
