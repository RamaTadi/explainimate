import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.coffman-conditions',
  title: 'The four deadlock conditions (Coffman)',
  assumes: 'threads and locks on a general-purpose OS',
  chapters: [{ slug: 'break-one-condition', title: 'Break one condition', load: () => import('./chapters/01-break-one-condition') }],
});
