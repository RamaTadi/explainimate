import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.recurrence-and-recursion-cost',
  title: 'Cost of recursive functions (recurrences, intuitively)',
  assumes: 'Python 3; recursion trees and Big-O',
  chapters: [{ slug: 'add-up-the-levels', title: 'Add up the levels', load: () => import('./chapters/01-add-up-the-levels') }],
});
