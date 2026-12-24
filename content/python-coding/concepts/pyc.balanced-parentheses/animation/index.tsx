import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.balanced-parentheses',
  title: "Check whether brackets are balanced",
  assumes: 'Python 3',
  chapters: [{ slug: 'a-stack-of-expected-closers', title: "Check whether brackets are balanced", load: () => import('./chapters/01-a-stack-of-expected-closers') }],
});
