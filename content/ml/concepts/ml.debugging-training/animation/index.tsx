import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.debugging-training',
  title: "Debugging a network that won't train",
  assumes: 'a training loop and the learning rate',
  chapters: [{ slug: 'read-the-loss-curve', title: 'Read the loss curve', load: () => import('./chapters/01-read-the-loss-curve') }],
});
