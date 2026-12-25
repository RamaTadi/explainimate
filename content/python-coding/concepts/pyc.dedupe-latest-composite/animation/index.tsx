import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.dedupe-latest-composite',
  title: "Keep the latest event per user and event type",
  assumes: 'Python 3',
  chapters: [{ slug: 'one-slot-per-key', title: "Keep the latest event per user and event type", load: () => import('./chapters/01-one-slot-per-key') }],
});
