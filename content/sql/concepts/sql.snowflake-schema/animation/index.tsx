import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.snowflake-schema',
  title: 'Snowflake schema and star vs snowflake',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'normalizing-the-points', title: 'Normalizing the points of the star', load: () => import('./chapters/01-normalizing-the-points') }],
});
