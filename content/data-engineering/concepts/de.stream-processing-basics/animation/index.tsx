import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.stream-processing-basics',
  title: 'Stream processing: events, stateless vs stateful',
  assumes: 'batch vs streaming processing',
  chapters: [{ slug: 'filter-vs-count', title: 'Filter vs count', load: () => import('./chapters/01-filter-vs-count') }],
});
