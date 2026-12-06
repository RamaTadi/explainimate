import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.candidate-super-keys',
  title: 'Candidate, super, alternate and composite keys',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'which-columns-identify-a-row', title: 'Which columns identify a row?', load: () => import('./chapters/01-which-columns-identify-a-row') }],
});
