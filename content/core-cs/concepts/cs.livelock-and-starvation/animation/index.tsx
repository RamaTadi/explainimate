import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.livelock-and-starvation',
  title: 'Livelock and starvation',
  assumes: 'threads and locks on a general-purpose OS',
  chapters: [{ slug: 'busy-but-stuck', title: 'Busy but stuck, or never served', load: () => import('./chapters/01-busy-but-stuck') }],
});
