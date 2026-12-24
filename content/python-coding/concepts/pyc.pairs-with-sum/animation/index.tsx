import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.pairs-with-sum',
  title: "Find all pairs that add up to a target",
  assumes: 'Python 3',
  chapters: [{ slug: 'collect-pairs', title: "Look for the partner, collect the pair once", load: () => import('./chapters/01-collect-pairs') }],
});
