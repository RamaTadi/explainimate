import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.bandits',
  title: 'Multi-armed bandits',
  assumes: 'an online experiment',
  chapters: [{ slug: 'explore-exploit', title: 'Shift traffic to the winner while learning', load: () => import('./chapters/01-explore-exploit') }],
});
