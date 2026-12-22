import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.retrieval-metrics',
  title: 'Retrieval metrics: recall@k and MRR',
  assumes: 'vector search and top-k, precision and recall; Python 3',
  chapters: [{ slug: 'score-the-ranking', title: 'Score the ranking', load: () => import('./chapters/01-score-the-ranking') }],
});
