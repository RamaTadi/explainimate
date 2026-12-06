import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.window-frames',
  title: 'Window frames and moving averages',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'sliding-frame', title: 'A frame that slides', load: () => import('./chapters/01-sliding-frame') }],
});
