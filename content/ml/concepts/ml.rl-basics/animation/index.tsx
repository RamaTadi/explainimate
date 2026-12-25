import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.rl-basics',
  title: 'Reinforcement learning: agent, environment, reward',
  assumes: 'a small grid game',
  chapters: [{ slug: 'the-loop', title: 'Act, get a reward, learn', load: () => import('./chapters/01-the-loop') }],
});
