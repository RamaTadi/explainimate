import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.file-ingestion',
  title: 'Ingesting files (landing, naming, arrival, archiving)',
  assumes: 'Python 3 and a daily CSV file drop into a landing folder',
  chapters: [{ slug: 'late-or-twice', title: 'Late, twice, or corrected', load: () => import('./chapters/01-late-or-twice') }],
});
