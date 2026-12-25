import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.design-streaming-pipeline',
  title: 'Designing a streaming pipeline end to end',
  assumes: 'Kafka and a stream processing engine',
  chapters: [{ slug: 'clickstream-pipeline', title: 'A clickstream pipeline', load: () => import('./chapters/01-clickstream-pipeline') }],
});
