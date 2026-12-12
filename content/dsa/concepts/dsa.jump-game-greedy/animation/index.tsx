import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.jump-game-greedy',
  title: 'Reachability greedy (jump game, gas station)',
  assumes: 'Python 3; greedy algorithms',
  chapters: [{ slug: 'furthest-reach', title: 'Track the furthest reach', load: () => import('./chapters/01-furthest-reach') }],
});
