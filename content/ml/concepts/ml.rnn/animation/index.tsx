import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.rnn',
  title: 'Recurrent neural networks',
  assumes: 'MLP layers and backpropagation',
  chapters: [{ slug: 'a-loop-with-memory', title: 'A loop with memory', load: () => import('./chapters/01-a-loop-with-memory') }],
});
