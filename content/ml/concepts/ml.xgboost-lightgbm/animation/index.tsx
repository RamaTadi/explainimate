import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.xgboost-lightgbm',
  title: 'XGBoost / LightGBM / CatBoost in practice',
  assumes: 'gradient boosting with decision trees',
  chapters: [{ slug: 'growth-and-dials', title: 'How the trees grow, which dials to turn', load: () => import('./chapters/01-growth-and-dials') }],
});
