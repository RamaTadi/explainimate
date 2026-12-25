import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.sargability',
  title: 'Why an index is not used (sargability)',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'bare-column', title: 'Keep the column bare', load: () => import('./chapters/01-bare-column') }],
});
