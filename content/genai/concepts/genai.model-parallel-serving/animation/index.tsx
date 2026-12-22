import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.model-parallel-serving',
  title: 'Serving models too big for one GPU',
  assumes: 'GPU memory for weights; how a transformer stacks layers; data parallelism',
  chapters: [{ slug: 'split-the-model', title: 'Split by layers or split every layer', load: () => import('./chapters/01-split-the-model') }],
});
