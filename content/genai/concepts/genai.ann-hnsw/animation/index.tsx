import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.ann-hnsw',
  title: 'Approximate nearest neighbour (HNSW, IVF)',
  assumes: 'vector search and top-k',
  chapters: [{ slug: 'hop-down-the-layers', title: 'Hop down the layers', load: () => import('./chapters/01-hop-down-the-layers') }],
});
