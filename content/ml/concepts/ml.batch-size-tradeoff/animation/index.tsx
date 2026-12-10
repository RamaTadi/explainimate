import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.batch-size-tradeoff',
  title: 'Batch size effects',
  assumes: 'batch, stochastic and mini-batch gradient descent',
  chapters: [{ slug: 'one-knob', title: 'One knob, three dials', load: () => import('./chapters/01-one-knob') }],
});
