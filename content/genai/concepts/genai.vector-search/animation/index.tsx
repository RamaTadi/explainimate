import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.vector-search',
  title: 'Vector similarity search and top-k',
  assumes: 'vector databases and cosine similarity; Python 3 with NumPy',
  chapters: [{ slug: 'nearest-k', title: 'The nearest k', load: () => import('./chapters/01-nearest-k') }],
});
