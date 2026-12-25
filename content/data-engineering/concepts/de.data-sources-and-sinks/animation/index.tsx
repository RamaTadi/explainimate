import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.data-sources-and-sinks',
  title: 'Sources and sinks',
  assumes: 'no prior data engineering knowledge',
  chapters: [{ slug: 'where-data-comes-from-and-goes', title: 'Where data comes from and where it goes', load: () => import('./chapters/01-where-data-comes-from-and-goes') }],
});
