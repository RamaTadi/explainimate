import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.rag-pipeline',
  title: 'The RAG pipeline: index, retrieve, generate',
  assumes: 'what RAG is and embeddings',
  chapters: [{ slug: 'two-phases', title: 'Two phases', load: () => import('./chapters/01-two-phases') }],
});
