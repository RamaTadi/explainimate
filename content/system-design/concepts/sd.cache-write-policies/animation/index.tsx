import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.cache-write-policies',
  title: 'Write-through, write-back, write-around, read-through',
  assumes: 'An app, a cache and a database, as in cache-aside',
  chapters: [{ slug: 'one-write-four-rules', title: 'One write, four rules', load: () => import('./chapters/01-one-write-four-rules') }],
});
