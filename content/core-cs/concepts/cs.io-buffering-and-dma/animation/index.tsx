import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.io-buffering-and-dma',
  title: 'I/O buffering, caching and DMA',
  assumes: 'A general-purpose OS on ordinary hardware; Python 3 for the example',
  chapters: [{ slug: 'cpu-stays-free', title: 'The CPU stays free', load: () => import('./chapters/01-cpu-stays-free') }],
});
