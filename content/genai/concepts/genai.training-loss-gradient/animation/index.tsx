import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.training-loss-gradient',
  title: 'Training loss and gradient descent for LLMs',
  assumes: 'pretraining by next-token prediction, gradient descent and backpropagation',
  chapters: [{ slug: 'cross-entropy', title: 'Cross-entropy over the vocabulary', load: () => import('./chapters/01-cross-entropy') }],
});
