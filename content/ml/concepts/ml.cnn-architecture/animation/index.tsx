import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.cnn-architecture',
  title: 'CNN architecture: conv-pool-dense, feature hierarchies',
  assumes: 'convolution, stride and padding, pooling',
  chapters: [{ slug: 'from-pixels-to-a-label', title: 'From pixels to a label', load: () => import('./chapters/01-from-pixels-to-a-label') }],
});
