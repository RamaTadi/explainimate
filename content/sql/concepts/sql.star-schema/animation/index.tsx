import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.star-schema',
  title: 'Star schema',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'one-hop-from-the-centre', title: 'One hop from the centre', load: () => import('./chapters/01-one-hop-from-the-centre') }],
});
