import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.query-rewriting',
  title: 'Query rewriting, multi-query and HyDE',
  assumes: 'the RAG pipeline and embedding space; Python 3',
  chapters: [{ slug: 'search-for-the-right-thing', title: 'Search for the right thing', load: () => import('./chapters/01-search-for-the-right-thing') }],
});
