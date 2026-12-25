import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.shuffle',
  title: 'The shuffle',
  assumes: 'narrow vs wide transformations in Spark',
  chapters: [{ slug: 'regroup-by-key', title: 'Regroup by key', load: () => import('./chapters/01-regroup-by-key') }],
});
