import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.linux-permissions',
  title: 'Linux file permissions and users',
  assumes: 'Linux (or macOS) with a shell',
  chapters: [{ slug: 'nine-bits', title: 'Nine bits, three digits', load: () => import('./chapters/01-nine-bits') }],
});
