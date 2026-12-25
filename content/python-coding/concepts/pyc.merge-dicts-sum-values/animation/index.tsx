import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.merge-dicts-sum-values',
  title: "Merge two dictionaries and add up shared keys",
  assumes: 'Python 3',
  chapters: [{ slug: 'copy-then-add', title: "Merge two dictionaries and add up shared keys", load: () => import('./chapters/01-copy-then-add') }],
});
