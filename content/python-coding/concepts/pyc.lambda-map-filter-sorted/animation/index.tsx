import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.lambda-map-filter-sorted',
  title: "Filter, sort and transform a list with lambda",
  assumes: 'Python 3',
  chapters: [{ slug: 'three-lambdas', title: "Keep, order, change: one lambda each", load: () => import('./chapters/01-three-lambdas') }],
});
