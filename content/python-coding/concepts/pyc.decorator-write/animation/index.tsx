import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.decorator-write',
  title: "Write a decorator that times a function",
  assumes: 'Python 3',
  chapters: [{ slug: 'follow-one-call', title: "Write a decorator that times a function", load: () => import('./chapters/01-follow-one-call') }],
});
