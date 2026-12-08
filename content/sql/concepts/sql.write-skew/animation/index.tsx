import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.write-skew',
  title: 'Write skew and serializable isolation',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'both-go-off-call', title: 'Both doctors go off call', load: () => import('./chapters/01-both-go-off-call') }],
});
