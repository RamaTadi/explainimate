import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.cache-and-db-scaling-ladder',
  title: 'Scaling a database step by step',
  assumes: 'A relational database behind a web app',
  chapters: [{ slug: 'climb-the-ladder', title: 'Climb the ladder', load: () => import('./chapters/01-climb-the-ladder') }],
});
