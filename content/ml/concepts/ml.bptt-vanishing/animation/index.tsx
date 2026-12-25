import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.bptt-vanishing',
  title: 'Backprop through time and long-range forgetting',
  assumes: 'RNNs and vanishing/exploding gradients',
  chapters: [{ slug: 'the-signal-fades', title: 'The signal fades', load: () => import('./chapters/01-the-signal-fades') }],
});
