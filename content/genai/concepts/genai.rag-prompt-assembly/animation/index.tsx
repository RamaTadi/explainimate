import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.rag-prompt-assembly',
  title: 'Building the prompt from retrieved context',
  assumes: 'the RAG pipeline and the context window; Python 3',
  chapters: [{ slug: 'fill-the-template', title: 'Fill the template', load: () => import('./chapters/01-fill-the-template') }],
});
