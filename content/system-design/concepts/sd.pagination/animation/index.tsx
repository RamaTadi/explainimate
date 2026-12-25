import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.pagination',
  title: 'Pagination: offset vs cursor',
  assumes: 'HTTP APIs and SQL',
  chapters: [{ slug: 'offset-vs-cursor', title: 'Offset vs cursor', load: () => import('./chapters/01-offset-vs-cursor') }],
});
