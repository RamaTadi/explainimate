import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.interrupts',
  title: 'Interrupts and how the CPU reacts',
  assumes: 'A typical CPU running a general-purpose OS',
  chapters: [{ slug: 'pause-handle-resume', title: 'Pause, handle, resume', load: () => import('./chapters/01-pause-handle-resume') }],
});
