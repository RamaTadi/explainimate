import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.stride-padding',
  title: 'Stride, padding and output size',
  assumes: 'how a convolution filter slides over an image',
  chapters: [{ slug: 'how-big-is-the-output', title: 'How big is the output?', load: () => import('./chapters/01-how-big-is-the-output') }],
});
