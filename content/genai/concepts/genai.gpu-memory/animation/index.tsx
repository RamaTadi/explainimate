import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.gpu-memory',
  title: 'Why models need GPU memory',
  assumes: 'what a parameter is; what a GPU is',
  chapters: [{ slug: 'three-slices', title: 'Weights, KV cache and activations', load: () => import('./chapters/01-three-slices') }],
});
