import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.knapsack-01',
  title: "0/1 knapsack: pick projects for the most value",
  assumes: 'Python 3',
  chapters: [{ slug: 'walkthrough', title: "0/1 knapsack: pick projects for the most value", load: () => import('./chapters/01-walkthrough') }],
});
