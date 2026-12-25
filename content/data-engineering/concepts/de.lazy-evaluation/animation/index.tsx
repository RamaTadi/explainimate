import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.lazy-evaluation',
  title: 'Lazy evaluation',
  assumes: 'Spark transformations and actions',
  chapters: [{ slug: 'see-the-whole-plan-first', title: 'See the whole plan first', load: () => import('./chapters/01-see-the-whole-plan-first') }],
});
