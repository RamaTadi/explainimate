import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.count-variants',
  title: 'COUNT(*) vs COUNT(col) vs COUNT(DISTINCT col)',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'three-ways-to-count', title: 'Three ways to count', load: () => import('./chapters/01-three-ways-to-count') }],
});
