import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.groupby-agg-mean',
  title: "Average grade per student with groupby",
  assumes: 'Python 3',
  chapters: [{ slug: 'split-then-average', title: "Average grade per student with groupby", load: () => import('./chapters/01-split-then-average') }],
});
