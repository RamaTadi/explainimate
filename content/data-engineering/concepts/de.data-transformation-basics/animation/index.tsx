import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.data-transformation-basics',
  title: 'Common transformations: filter, join, aggregate, enrich',
  assumes: 'standard SQL',
  chapters: [{ slug: 'four-moves', title: 'Four moves on one table', load: () => import('./chapters/01-four-moves') }],
});
