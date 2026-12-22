import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.reranking',
  title: 'Reranking',
  assumes: 'vector search and top-k; Python 3',
  chapters: [{ slug: 'retrieve-many-keep-few', title: 'Retrieve many, keep few', load: () => import('./chapters/01-retrieve-many-keep-few') }],
});
