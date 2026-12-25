import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.batch-norm',
  title: 'Batch normalization',
  assumes: 'a multilayer neural network trained on mini-batches',
  chapters: [{ slug: 'normalize-the-batch', title: 'Normalize the batch', load: () => import('./chapters/01-normalize-the-batch') }],
});
