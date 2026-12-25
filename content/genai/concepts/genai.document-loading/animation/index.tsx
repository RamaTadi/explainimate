import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.document-loading',
  title: 'Loading and cleaning documents',
  assumes: 'the RAG pipeline; Python 3',
  chapters: [{ slug: 'clean-text-in', title: 'Clean text in', load: () => import('./chapters/01-clean-text-in') }],
});
