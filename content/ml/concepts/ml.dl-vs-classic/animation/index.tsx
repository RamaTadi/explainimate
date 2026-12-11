import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.dl-vs-classic',
  title: 'Choosing a model: classic ML vs deep learning',
  assumes: 'classic models such as random forests and a basic neural network',
  chapters: [{ slug: 'tables-vs-pixels', title: 'Tables vs pixels', load: () => import('./chapters/01-tables-vs-pixels') }],
});
