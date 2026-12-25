import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.kafka-rebalance-lag',
  title: 'Consumer rebalancing and lag',
  assumes: 'Kafka offsets and consumer groups',
  chapters: [{ slug: 'falling-behind', title: 'Falling behind', load: () => import('./chapters/01-falling-behind') }],
});
