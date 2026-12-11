import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.gpu-and-frameworks',
  title: 'Why GPUs, tensors and autograd frameworks',
  assumes: 'a multilayer neural network',
  chapters: [{ slug: 'thousands-at-once', title: 'Thousands at once', load: () => import('./chapters/01-thousands-at-once') }],
});
