import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.data-augmentation',
  title: 'Data augmentation',
  assumes: 'the idea of overfitting',
  chapters: [{ slug: 'one-photo-many-examples', title: 'One photo, many examples', load: () => import('./chapters/01-one-photo-many-examples') }],
});
