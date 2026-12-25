import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.graph-rag',
  title: 'Graph RAG and structured retrieval',
  assumes: 'the RAG pipeline and vector search; Python 3',
  chapters: [{ slug: 'follow-the-edges', title: 'Follow the edges', load: () => import('./chapters/01-follow-the-edges') }],
});
