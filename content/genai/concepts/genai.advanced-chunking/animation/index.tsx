import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.advanced-chunking',
  title: 'Parent-document retrieval and contextual chunks',
  assumes: 'chunking, overlap and the RAG pipeline; Python 3',
  chapters: [{ slug: 'search-small-read-big', title: 'Search small, read big', load: () => import('./chapters/01-search-small-read-big') }],
});
