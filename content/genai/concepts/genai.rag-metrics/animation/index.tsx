import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.rag-metrics',
  title: 'RAG metrics: faithfulness, relevance, context precision/recall',
  assumes: 'a RAG system: retrieve chunks, then answer from them',
  chapters: [{ slug: 'score-each-half', title: 'Score the retriever and the generator separately', load: () => import('./chapters/01-score-each-half') }],
});
