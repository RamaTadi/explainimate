import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.what-happens-when-you-run-a-program',
  title: 'What happens when you run a program',
  assumes: 'Linux, a compiled C program, a shell such as bash',
  chapters: [{ slug: 'from-enter-to-main', title: 'From Enter to main()', load: () => import('./chapters/01-from-enter-to-main') }],
});
