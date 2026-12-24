import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.email-regex',
  title: "Check whether an email address is valid with a regular expression",
  assumes: 'Python 3',
  chapters: [{ slug: 'match-piece-by-piece', title: "Check whether an email address is valid with a regular expression", load: () => import('./chapters/01-match-piece-by-piece') }],
});
