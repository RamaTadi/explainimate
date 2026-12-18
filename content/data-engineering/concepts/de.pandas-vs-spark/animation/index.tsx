import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.pandas-vs-spark',
  title: 'When pandas is enough and when you need Spark',
  assumes: 'general data engineering; Python',
  chapters: [{ slug: 'does-it-fit', title: 'Does it fit?', load: () => import('./chapters/01-does-it-fit') }],
});
