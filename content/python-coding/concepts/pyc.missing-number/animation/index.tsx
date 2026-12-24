import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.missing-number',
  title: "Find the missing number from 1 to n",
  assumes: 'Python 3',
  chapters: [{ slug: 'expected-minus-actual', title: "Find the missing number from 1 to n", load: () => import('./chapters/01-expected-minus-actual') }],
});
