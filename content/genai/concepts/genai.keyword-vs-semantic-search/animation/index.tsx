import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.keyword-vs-semantic-search',
  title: 'Keyword (BM25) vs semantic search',
  assumes: 'vector search and embeddings; Python 3',
  chapters: [{ slug: 'words-or-meaning', title: 'Words or meaning?', load: () => import('./chapters/01-words-or-meaning') }],
});
