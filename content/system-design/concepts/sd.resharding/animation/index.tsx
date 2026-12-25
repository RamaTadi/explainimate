import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.resharding',
  title: 'Rebalancing and resharding',
  assumes: 'A sharded database with a shard map',
  chapters: [{ slug: 'move-a-shard-live', title: 'Move a shard while serving', load: () => import('./chapters/01-move-a-shard-live') }],
});
