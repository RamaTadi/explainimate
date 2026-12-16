import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.latency-vs-throughput',
  title: 'Latency vs throughput',
  assumes: 'no prior data engineering knowledge',
  chapters: [{ slug: 'how-long-vs-how-many', title: 'How long vs how many', load: () => import('./chapters/01-how-long-vs-how-many') }],
});
