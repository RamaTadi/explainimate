import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.data-validation-checks',
  title: 'Validation checks in pipelines (not null, unique, ranges, row counts)',
  assumes: 'Data quality dimensions; basic pandas',
  chapters: [{ slug: 'through-the-gates', title: 'Through the gates', load: () => import('./chapters/01-through-the-gates') }],
});
