import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.cache-hit-ratio',
  title: 'Hit ratio and locality',
  assumes: 'A cache in front of a database',
  chapters: [{ slug: 'counting-hits', title: 'Counting hits', load: () => import('./chapters/01-counting-hits') }],
});
