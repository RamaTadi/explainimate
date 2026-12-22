import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.hybrid-search',
  title: 'Hybrid search',
  assumes: 'keyword (BM25) and semantic search; Python 3',
  chapters: [{ slug: 'fuse-the-ranks', title: 'Fuse the ranks', load: () => import('./chapters/01-fuse-the-ranks') }],
});
