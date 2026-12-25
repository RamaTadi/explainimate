import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.rag-freshness-security',
  title: 'Index freshness and access control',
  assumes: 'metadata filtering and the RAG pipeline; Python 3',
  chapters: [{ slug: 'fresh-and-permitted', title: 'Fresh and permitted', load: () => import('./chapters/01-fresh-and-permitted') }],
});
