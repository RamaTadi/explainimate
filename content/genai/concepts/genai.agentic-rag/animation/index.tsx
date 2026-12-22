import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.agentic-rag',
  title: 'Agentic RAG',
  assumes: 'the RAG pipeline and the agent loop; no code needed',
  chapters: [{ slug: 'search-again', title: 'Search, read, search again', load: () => import('./chapters/01-search-again') }],
});
