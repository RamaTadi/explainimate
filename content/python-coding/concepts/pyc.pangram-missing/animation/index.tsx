import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.pangram-missing',
  title: "List the letters missing from a pangram",
  assumes: 'Python 3',
  chapters: [{ slug: 'tick-off-the-alphabet', title: "List the letters missing from a pangram", load: () => import('./chapters/01-tick-off-the-alphabet') }],
});
