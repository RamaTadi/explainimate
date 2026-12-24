import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.coin-change-ways',
  title: "Count the ways to make an amount from coins",
  assumes: 'Python 3',
  chapters: [{ slug: 'one-coin-at-a-time', title: "Count the ways to make an amount from coins", load: () => import('./chapters/01-one-coin-at-a-time') }],
});
