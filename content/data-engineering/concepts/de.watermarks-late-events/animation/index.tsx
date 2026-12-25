import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.watermarks-late-events',
  title: 'Watermarks and late events',
  assumes: 'event-time windows in a stream job',
  chapters: [{ slug: 'watermark-line', title: 'The watermark line', load: () => import('./chapters/01-watermark-line') }],
});
