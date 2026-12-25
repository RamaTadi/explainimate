import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.word-embeddings',
  title: 'Embeddings: words (and items) as vectors',
  assumes: 'neural network layers and distance between points',
  chapters: [{ slug: 'words-as-points', title: 'Words as points on a map', load: () => import('./chapters/01-words-as-points') }],
});
