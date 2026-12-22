import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.rag-failure-modes',
  title: 'Why RAG fails',
  assumes: 'the RAG pipeline: load, chunk, embed, retrieve, generate',
  chapters: [{ slug: 'which-stage-broke', title: 'Which stage broke?', load: () => import('./chapters/01-which-stage-broke') }],
});
