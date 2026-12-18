import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.upsert-merge',
  title: 'Upsert / MERGE in pipelines',
  assumes: 'SQL (standard MERGE, as in PostgreSQL)',
  chapters: [{ slug: 'match-update-insert', title: 'Match, update, insert', load: () => import('./chapters/01-match-update-insert') }],
});
