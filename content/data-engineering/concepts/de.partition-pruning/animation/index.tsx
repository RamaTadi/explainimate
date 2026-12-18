import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.partition-pruning',
  title: 'Partition pruning',
  assumes: 'a partitioned table, standard SQL',
  chapters: [{ slug: 'skip-by-name', title: 'Skipping folders by name', load: () => import('./chapters/01-skip-by-name') }],
});
