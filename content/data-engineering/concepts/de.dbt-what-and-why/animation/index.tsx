import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.dbt-what-and-why',
  title: 'What dbt is',
  assumes: 'SQL and a cloud data warehouse',
  chapters: [{ slug: 'only-the-t', title: 'Only the T of ELT', load: () => import('./chapters/01-only-the-t') }],
});
