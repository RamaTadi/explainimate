import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.badge-events-sliding-window',
  title: "Find badges with too many events in a short time",
  assumes: 'Python 3',
  chapters: [{ slug: 'slide-over-sorted-times', title: "Find badges with too many events in a short time", load: () => import('./chapters/01-slide-over-sorted-times') }],
});
