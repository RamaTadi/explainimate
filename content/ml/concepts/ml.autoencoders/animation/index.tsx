import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.autoencoders',
  title: 'Autoencoders',
  assumes: 'PCA, backpropagation and a multilayer network',
  chapters: [{ slug: 'squeeze-and-rebuild', title: 'Squeeze and rebuild', load: () => import('./chapters/01-squeeze-and-rebuild') }],
});
