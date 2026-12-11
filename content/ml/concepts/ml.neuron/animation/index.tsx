import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.neuron',
  title: 'The artificial neuron (weighted sum + activation)',
  assumes: 'logistic regression and the sigmoid',
  chapters: [{ slug: 'weigh-sum-squash', title: 'Weigh, sum, squash', load: () => import('./chapters/01-weigh-sum-squash') }],
});
