import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.precision-recall',
  title: 'Precision and recall',
  assumes: 'binary classification',
  chapters: [{ slug: 'two-questions', title: 'Two questions about the same alerts', load: () => import('./chapters/01-two-questions') }],
});
