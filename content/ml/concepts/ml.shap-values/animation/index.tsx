import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.shap-values',
  title: 'SHAP values and per-prediction explanations',
  assumes: 'a trained model and global feature importance',
  chapters: [{ slug: 'from-average-to-this-prediction', title: 'From the average to this prediction', load: () => import('./chapters/01-from-average-to-this-prediction') }],
});
