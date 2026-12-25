import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.incremental-watermark-column',
  title: 'Incremental loads with a high-water mark',
  assumes: 'standard SQL',
  chapters: [{ slug: 'moving-the-mark', title: 'Moving the mark', load: () => import('./chapters/01-moving-the-mark') }],
});
