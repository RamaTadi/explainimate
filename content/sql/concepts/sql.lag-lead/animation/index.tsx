import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.lag-lead',
  title: 'LAG and LEAD',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'reach-the-neighbour', title: 'Reach the previous or next row', load: () => import('./chapters/01-reach-the-neighbour') }],
});
