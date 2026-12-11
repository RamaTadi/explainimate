import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.model-compression',
  title: 'Model compression: pruning, quantization, distillation',
  assumes: 'a multilayer neural network',
  chapters: [{ slug: 'three-ways-to-shrink', title: 'Three ways to shrink', load: () => import('./chapters/01-three-ways-to-shrink') }],
});
