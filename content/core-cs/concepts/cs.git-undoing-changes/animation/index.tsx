import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.git-undoing-changes',
  title: 'reset vs revert vs restore',
  assumes: 'Git on the command line',
  chapters: [{ slug: 'rewind-or-cancel', title: 'Rewind, or cancel forward', load: () => import('./chapters/01-rewind-or-cancel') }],
});
