import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.string-building',
  title: 'Building strings efficiently (join / builder)',
  assumes: 'immutable strings; amortized append; Python 3 for the code',
  chapters: [{ slug: 'copy-once', title: 'Copy once, not every time', load: () => import('./chapters/01-copy-once') }],
});
