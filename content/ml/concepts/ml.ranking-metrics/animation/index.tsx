import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.ranking-metrics',
  title: 'Ranking metrics: precision@k, MRR, NDCG',
  assumes: 'search or recommendation results; Python 3 with scikit-learn for the code',
  chapters: [{ slug: 'position-matters', title: 'Where the good results sit', load: () => import('./chapters/01-position-matters') }],
});
