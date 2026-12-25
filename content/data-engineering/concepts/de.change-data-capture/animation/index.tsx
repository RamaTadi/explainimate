import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.change-data-capture',
  title: 'Change data capture (CDC)',
  assumes: 'a relational source database and a warehouse copy',
  chapters: [{ slug: 'ordered-changes', title: 'Send the changes, not the table', load: () => import('./chapters/01-ordered-changes') }],
});
