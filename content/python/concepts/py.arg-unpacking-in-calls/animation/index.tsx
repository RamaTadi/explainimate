import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.arg-unpacking-in-calls',
  title: 'Unpacking with * and ** in calls; keyword-only arguments',
  assumes: 'Python 3',
  chapters: [{ slug: 'fan-out-and-wall-off', title: 'Fan out, and wall off', load: () => import('./chapters/01-fan-out-and-wall-off') }],
});
