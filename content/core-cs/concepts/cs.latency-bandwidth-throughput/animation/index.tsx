import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.latency-bandwidth-throughput',
  title: 'Latency, bandwidth, throughput',
  assumes: 'Any computer network',
  chapters: [{ slug: 'the-pipe', title: 'The pipe', load: () => import('./chapters/01-the-pipe') }],
});
