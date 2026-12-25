import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.soft-vs-hard-deletes',
  title: 'Soft vs hard deletes in pipelines',
  assumes: 'general data engineering; SQL',
  chapters: [{ slug: 'remove-or-flag', title: 'Remove or flag', load: () => import('./chapters/01-remove-or-flag') }],
});
