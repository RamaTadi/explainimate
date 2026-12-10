import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.choosing-a-metric',
  title: 'Choosing a metric from business cost',
  assumes: 'binary classification; school arithmetic',
  chapters: [{ slug: 'cost-decides', title: 'The cost of each mistake decides', load: () => import('./chapters/01-cost-decides') }],
});
