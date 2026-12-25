import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.volatile-and-visibility',
  title: 'Visibility between threads: caches and volatile',
  assumes: 'threads on a multi-core CPU; code is Java-style pseudocode',
  chapters: [{ slug: 'stale-flag', title: 'The flag that never arrives', load: () => import('./chapters/01-stale-flag') }],
});
