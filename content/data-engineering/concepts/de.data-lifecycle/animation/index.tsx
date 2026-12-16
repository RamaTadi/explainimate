import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.data-lifecycle',
  title: 'Data lifecycle: generate, ingest, store, transform, serve',
  assumes: 'no prior data engineering knowledge',
  chapters: [{ slug: 'one-order-five-stages', title: 'One order, five stages', load: () => import('./chapters/01-one-order-five-stages') }],
});
