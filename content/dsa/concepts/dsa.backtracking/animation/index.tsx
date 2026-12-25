import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.backtracking',
  title: 'Backtracking: choose, explore, un-choose',
  assumes: 'Python 3; recursion and recursion trees',
  chapters: [{ slug: 'choose-explore-unchoose', title: 'Choose, explore, un-choose', load: () => import('./chapters/01-choose-explore-unchoose') }],
});
