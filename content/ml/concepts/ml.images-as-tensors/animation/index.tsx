import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.images-as-tensors',
  title: 'Images as numbers; why MLPs struggle on images',
  assumes: 'what an MLP (fully connected network) is',
  chapters: [{ slug: 'a-grid-of-numbers', title: 'A grid of numbers', load: () => import('./chapters/01-a-grid-of-numbers') }],
});
