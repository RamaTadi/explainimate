import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.kernel-vs-user-mode',
  title: 'Kernel mode vs user mode',
  assumes: 'A general-purpose OS such as Linux, Windows or macOS',
  chapters: [{ slug: 'two-modes-one-gate', title: 'Two modes, one gate', load: () => import('./chapters/01-two-modes-one-gate') }],
});
