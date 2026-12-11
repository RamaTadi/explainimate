import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.lr-schedules',
  title: 'Learning-rate schedules and warmup',
  assumes: 'mini-batch gradient descent and the learning rate',
  chapters: [{ slug: 'big-steps-then-small', title: 'Big steps, then small', load: () => import('./chapters/01-big-steps-then-small') }],
});
