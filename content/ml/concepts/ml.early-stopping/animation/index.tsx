import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.early-stopping',
  title: 'Early stopping',
  assumes: 'a model trained over many epochs, such as a neural network',
  chapters: [{ slug: 'stop-at-the-minimum', title: 'Stop where validation loss bottoms out', load: () => import('./chapters/01-stop-at-the-minimum') }],
});
