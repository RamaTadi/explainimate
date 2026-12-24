import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.median-imputation',
  title: "Fill missing prices with the median",
  assumes: 'Python 3',
  chapters: [{ slug: 'find-the-middle-fill-the-gaps', title: "Fill missing prices with the median", load: () => import('./chapters/01-find-the-middle-fill-the-gaps') }],
});
