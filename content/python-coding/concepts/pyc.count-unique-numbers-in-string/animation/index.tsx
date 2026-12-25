import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.count-unique-numbers-in-string',
  title: "Count the different numbers hidden in a string",
  assumes: 'Python 3',
  chapters: [{ slug: 'pull-out-the-numbers', title: "Count the different numbers hidden in a string", load: () => import('./chapters/01-pull-out-the-numbers') }],
});
