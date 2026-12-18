import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.cdc-event-shape',
  title: 'CDC events, deletes and applying them downstream',
  assumes: 'general data engineering; SQL MERGE',
  chapters: [{ slug: 'apply-each-event', title: 'Apply each event', load: () => import('./chapters/01-apply-each-event') }],
});
