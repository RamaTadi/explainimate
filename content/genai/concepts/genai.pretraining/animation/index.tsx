import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.pretraining',
  title: 'Pretraining on next-token prediction',
  assumes: 'next-token prediction, a loss function, gradient descent and backpropagation',
  chapters: [{ slug: 'learn-from-text', title: 'Learning from the next word', load: () => import('./chapters/01-learn-from-text') }],
});
