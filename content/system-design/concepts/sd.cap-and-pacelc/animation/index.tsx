import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.cap-and-pacelc',
  title: 'CAP theorem (and PACELC)',
  assumes: 'A database replicated across two nodes',
  chapters: [{ slug: 'refuse-or-answer', title: 'Refuse or answer', load: () => import('./chapters/01-refuse-or-answer') }],
});
