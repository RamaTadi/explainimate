import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.context-manager-protocol',
  title: "How a context manager works (__enter__ and __exit__)",
  assumes: 'Python 3',
  chapters: [{ slug: 'enter-and-exit', title: "__enter__ and __exit__", load: () => import('./chapters/01-enter-and-exit') }],
});
