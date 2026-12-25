import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.boyer-moore-voting',
  title: 'Majority element (Boyer-Moore voting)',
  assumes: 'Python 3; arrays and loops; Big-O notation',
  chapters: [{ slug: 'votes-cancel-out', title: 'Votes cancel out', load: () => import('./chapters/01-votes-cancel-out') }],
});
