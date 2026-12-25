import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.k-closest-points-origin',
  title: "Find the K points closest to the origin",
  assumes: 'Python 3',
  chapters: [{ slug: 'throw-out-the-farthest', title: "Find the K points closest to the origin", load: () => import('./chapters/01-throw-out-the-farthest') }],
});
