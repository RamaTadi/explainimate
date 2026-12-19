import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.broadcast-join',
  title: 'Broadcast join vs sort-merge join',
  assumes: 'Apache Spark; DataFrames',
  chapters: [{ slug: 'copy-the-small-side', title: 'Copy the small side', load: () => import('./chapters/01-copy-the-small-side') }],
});
