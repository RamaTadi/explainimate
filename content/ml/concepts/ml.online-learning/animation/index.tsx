import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.online-learning',
  title: 'Online learning and retraining strategies',
  assumes: 'a deployed ML model',
  chapters: [{ slug: 'stream-vs-schedule', title: 'Update per example, or retrain on a schedule', load: () => import('./chapters/01-stream-vs-schedule') }],
});
