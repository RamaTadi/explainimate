import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.full-vs-incremental-load',
  title: 'Full load vs incremental load',
  assumes: 'standard SQL',
  chapters: [{ slug: 'copy-all-or-changes', title: 'Copy everything, or only the changes', load: () => import('./chapters/01-copy-all-or-changes') }],
});
