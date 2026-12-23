import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.lock-free-structures',
  title: 'Lock-free data structures',
  assumes: 'threads on a multi-core CPU; code is pseudocode',
  chapters: [{ slug: 'cas-stack-push', title: 'A stack push with CAS', load: () => import('./chapters/01-cas-stack-push') }],
});
