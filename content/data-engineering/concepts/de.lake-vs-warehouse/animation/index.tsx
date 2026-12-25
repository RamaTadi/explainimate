import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.lake-vs-warehouse',
  title: 'Data lake vs data warehouse',
  assumes: 'general data engineering',
  chapters: [{ slug: 'two-homes-two-questions', title: 'Two homes, two questions', load: () => import('./chapters/01-two-homes-two-questions') }],
});
