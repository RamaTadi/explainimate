import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.chunk-overlap-strategies',
  title: 'Overlap and chunking strategies',
  assumes: 'chunking and embeddings; Python 3',
  chapters: [{ slug: 'where-to-cut', title: 'Where to cut', load: () => import('./chapters/01-where-to-cut') }],
});
