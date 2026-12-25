import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.q-learning',
  title: 'Q-learning and value functions',
  assumes: 'a small grid game',
  chapters: [{ slug: 'value-flows-back', title: 'Values flow back from the reward', load: () => import('./chapters/01-value-flows-back') }],
});
