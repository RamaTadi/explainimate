import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.cost-sensitive-learning',
  title: 'Cost-sensitive learning and focal loss',
  assumes: 'imbalanced classes and choosing a metric',
  chapters: [{ slug: 'costs-set-the-threshold', title: 'Costs set the threshold', load: () => import('./chapters/01-costs-set-the-threshold') }],
});
