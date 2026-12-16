import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.batch-vs-streaming',
  title: 'Batch vs streaming processing',
  assumes: 'no prior data engineering knowledge',
  chapters: [{ slug: 'same-events-two-ways', title: 'The same events, two ways', load: () => import('./chapters/01-same-events-two-ways') }],
});
