import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.count-occurrences-list',
  title: "Count how often each value appears in a list",
  assumes: 'Python 3',
  chapters: [{ slug: 'one-tally-per-value', title: "Count how often each value appears in a list", load: () => import('./chapters/01-one-tally-per-value') }],
});
