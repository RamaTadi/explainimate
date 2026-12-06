import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.temp-tables',
  title: 'Temporary tables',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'how-long-it-lives', title: 'A scratch table for one session', load: () => import('./chapters/01-how-long-it-lives') }],
});
