import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.git-merge-vs-rebase',
  title: 'Git merge vs rebase',
  assumes: 'Git on the command line',
  chapters: [{ slug: 'tie-or-replay', title: 'Tie together, or replay on top', load: () => import('./chapters/01-tie-or-replay') }],
});
