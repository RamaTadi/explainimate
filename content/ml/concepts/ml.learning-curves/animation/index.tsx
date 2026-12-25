import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.learning-curves',
  title: 'Reading learning curves',
  assumes: 'basic supervised learning',
  chapters: [{ slug: 'reading-the-gap', title: 'Reading the gap', load: () => import('./chapters/01-reading-the-gap') }],
});
