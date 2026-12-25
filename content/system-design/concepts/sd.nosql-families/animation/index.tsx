import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.nosql-families',
  title: 'The four NoSQL families',
  assumes: 'Basic system design',
  chapters: [{ slug: 'four-query-shapes', title: 'Four query shapes', load: () => import('./chapters/01-four-query-shapes') }],
});
