import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.assert-and-debugging',
  title: 'assert, print debugging and pdb',
  assumes: 'Python 3',
  chapters: [{ slug: 'stop-and-look', title: 'Stop and look', load: () => import('./chapters/01-stop-and-look') }],
});
