import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.pooling',
  title: 'Pooling',
  assumes: 'convolution filters and feature maps',
  chapters: [{ slug: 'keep-the-strongest', title: 'Keep the strongest', load: () => import('./chapters/01-keep-the-strongest') }],
});
