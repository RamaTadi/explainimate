import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.what-is-rag',
  title: 'What is RAG',
  assumes: 'embeddings and the context window',
  chapters: [{ slug: 'look-it-up-first', title: 'Look it up first', load: () => import('./chapters/01-look-it-up-first') }],
});
