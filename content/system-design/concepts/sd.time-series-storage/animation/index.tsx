import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.time-series-storage',
  title: 'Time-series storage and downsampling',
  assumes: 'Basic system design',
  chapters: [{ slug: 'fine-now-coarse-later', title: 'Fine now, coarse later', load: () => import('./chapters/01-fine-now-coarse-later') }],
});
