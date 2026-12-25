import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.policy-gradient',
  title: 'Policy gradients',
  assumes: 'a small game played by a neural network',
  chapters: [{ slug: 'nudge-the-odds', title: 'Make good episodes more likely', load: () => import('./chapters/01-nudge-the-odds') }],
});
