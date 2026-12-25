import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.csv-and-json',
  title: 'CSV and JSON',
  assumes: 'Python 3',
  chapters: [{ slug: 'position-vs-names', title: 'Position vs names', load: () => import('./chapters/01-position-vs-names') }],
});
