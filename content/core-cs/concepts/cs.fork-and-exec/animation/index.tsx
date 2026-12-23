import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.fork-and-exec',
  title: 'Creating a process: fork and exec',
  assumes: 'Python 3 on Linux or macOS (os.fork is Unix-only)',
  chapters: [{ slug: 'clone-then-replace', title: 'Clone, then replace', load: () => import('./chapters/01-clone-then-replace') }],
});
