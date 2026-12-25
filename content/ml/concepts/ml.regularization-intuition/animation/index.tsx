import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.regularization-intuition',
  title: 'Regularization: why penalize complexity',
  assumes: 'supervised learning with a loss function',
  chapters: [{ slug: 'tighten-the-penalty', title: 'A penalty that pulls a wiggly fit smooth', load: () => import('./chapters/01-tighten-the-penalty') }],
});
