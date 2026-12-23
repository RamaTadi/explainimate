import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.user-vs-kernel-threads',
  title: 'User-level vs kernel-level threads',
  assumes: 'A general-purpose OS such as Linux, macOS or Windows',
  chapters: [{ slug: 'who-knows-the-thread', title: 'Who knows the thread exists', load: () => import('./chapters/01-who-knows-the-thread') }],
});
