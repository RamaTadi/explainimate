import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.multiprocessing-basics',
  title: 'Processes with multiprocessing',
  assumes: 'Python 3',
  chapters: [{ slug: 'one-python-per-core', title: 'One Python per core', load: () => import('./chapters/01-one-python-per-core') }],
});
