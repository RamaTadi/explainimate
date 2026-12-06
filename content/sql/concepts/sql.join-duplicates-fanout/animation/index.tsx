import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.join-duplicates-fanout',
  title: 'Why joins multiply rows (one-to-many fan-out)',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'one-customer-three-rows', title: 'One customer, three rows', load: () => import('./chapters/01-one-customer-three-rows') }],
});
