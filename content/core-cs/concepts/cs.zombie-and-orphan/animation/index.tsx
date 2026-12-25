import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.zombie-and-orphan',
  title: 'Zombie and orphan processes',
  assumes: 'Python 3 on Linux or macOS (os.fork is Unix-only)',
  chapters: [{ slug: 'who-collects-the-exit-status', title: 'Who collects the exit status', load: () => import('./chapters/01-who-collects-the-exit-status') }],
});
