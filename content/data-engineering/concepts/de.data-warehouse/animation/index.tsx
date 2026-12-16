import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.data-warehouse',
  title: 'Data warehouse (and data marts)',
  assumes: 'general data engineering; standard SQL',
  chapters: [{ slug: 'one-tidy-place-to-ask', title: 'One tidy place to ask questions', load: () => import('./chapters/01-one-tidy-place-to-ask') }],
});
