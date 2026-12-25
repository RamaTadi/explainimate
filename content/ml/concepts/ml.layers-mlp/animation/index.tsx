import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.layers-mlp',
  title: 'Layers, hidden units, the MLP and the forward pass',
  assumes: 'the artificial neuron (weighted sum + activation)',
  chapters: [{ slug: 'layer-by-layer', title: 'Layer by layer', load: () => import('./chapters/01-layer-by-layer') }],
});
