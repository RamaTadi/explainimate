import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.narrow-vs-wide',
  title: 'Narrow vs wide transformations',
  assumes: 'Spark jobs, stages and tasks',
  chapters: [{ slug: 'one-parent-or-many', title: 'One parent or many', load: () => import('./chapters/01-one-parent-or-many') }],
});
