import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.threading-basics',
  title: 'Threads with threading',
  assumes: 'Python 3',
  chapters: [{ slug: 'start-overlap-join', title: 'Start, overlap, join', load: () => import('./chapters/01-start-overlap-join') }],
});
