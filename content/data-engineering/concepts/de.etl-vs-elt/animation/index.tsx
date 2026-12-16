import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.etl-vs-elt',
  title: 'ETL vs ELT: which and when',
  assumes: 'a cloud SQL data warehouse and typical pipeline targets',
  chapters: [{ slug: 'choosing', title: 'Choosing where the T runs', load: () => import('./chapters/01-choosing') }],
});
