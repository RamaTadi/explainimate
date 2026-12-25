import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.cross-shard-queries',
  title: 'Cross-shard queries and joins',
  assumes: 'A sharded SQL database',
  chapters: [{ slug: 'scatter-and-gather', title: 'Scatter and gather', load: () => import('./chapters/01-scatter-and-gather') }],
});
