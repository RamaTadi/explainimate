import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.forward-pass',
  title: 'Forward pass and matrix shapes',
  assumes: 'layers of neurons; matrix multiplication',
  chapters: [{ slug: 'follow-the-shapes', title: 'Follow the shapes', load: () => import('./chapters/01-follow-the-shapes') }],
});
