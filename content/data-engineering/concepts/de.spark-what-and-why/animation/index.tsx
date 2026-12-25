import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.spark-what-and-why',
  title: 'What Spark is and why it exists',
  assumes: 'general data engineering; Python',
  chapters: [{ slug: 'split-the-work', title: 'Split the work', load: () => import('./chapters/01-split-the-work') }],
});
