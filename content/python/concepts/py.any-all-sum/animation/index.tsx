import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.any-all-sum',
  title: "any, all, sum, min and max",
  assumes: 'Python 3',
  chapters: [{ slug: 'boil-down-a-list', title: "Boil a list down to one value", load: () => import('./chapters/01-boil-down-a-list') }],
});
