import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.chunking',
  title: 'Chunking, overlap and strategies',
  assumes: 'the RAG pipeline and embeddings; Python 3',
  chapters: [{ slug: 'how-big-a-piece', title: 'How big a piece?', load: () => import('./chapters/01-how-big-a-piece') }],
});
