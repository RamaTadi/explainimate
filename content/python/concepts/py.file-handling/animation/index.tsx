import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.file-handling',
  title: 'Reading and writing files',
  assumes: 'Python 3',
  chapters: [{ slug: 'lines-and-modes', title: 'Lines in, and the three modes', load: () => import('./chapters/01-lines-and-modes') }],
});
