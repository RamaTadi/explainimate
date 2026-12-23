import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.memory-hierarchy',
  title: 'CPU, RAM, disk and the memory hierarchy',
  assumes: 'A typical laptop or server',
  chapters: [{ slug: 'the-pyramid', title: 'The memory pyramid', load: () => import('./chapters/01-the-pyramid') }],
});
