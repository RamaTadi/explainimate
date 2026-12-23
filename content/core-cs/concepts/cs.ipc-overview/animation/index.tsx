import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.ipc-overview',
  title: 'Inter-process communication',
  assumes: 'A general-purpose OS such as Linux, macOS or Windows; Python 3 for the example',
  chapters: [{ slug: 'pipe-queue-shared-memory', title: 'Pipe, queue, shared memory', load: () => import('./chapters/01-pipe-queue-shared-memory') }],
});
