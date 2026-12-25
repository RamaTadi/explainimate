import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.signals',
  title: 'Signals',
  assumes: 'Python 3 on Linux or macOS',
  chapters: [{ slug: 'handler-or-default', title: 'Handler, or default action', load: () => import('./chapters/01-handler-or-default') }],
});
