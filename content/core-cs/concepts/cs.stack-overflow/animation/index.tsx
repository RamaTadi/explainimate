import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.stack-overflow',
  title: 'Stack overflow',
  assumes: 'Python 3; the stack limit is drawn far smaller than real',
  chapters: [{ slug: 'frames-past-the-limit', title: 'Frames past the limit', load: () => import('./chapters/01-frames-past-the-limit') }],
});
