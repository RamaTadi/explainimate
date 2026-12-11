import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.feature-creation',
  title: 'Feature engineering: interactions, aggregates, dates',
  assumes: 'features as table columns; a model that learns from them',
  chapters: [{ slug: 'new-columns-sharper-patterns', title: 'New columns, sharper patterns', load: () => import('./chapters/01-new-columns-sharper-patterns') }],
});
