import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.convolution',
  title: 'Convolution and filters',
  assumes: 'images stored as grids of pixel numbers',
  chapters: [{ slug: 'slide-multiply-add', title: 'Slide, multiply, add', load: () => import('./chapters/01-slide-multiply-add') }],
});
