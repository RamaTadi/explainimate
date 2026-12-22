import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.acid-vs-base',
  title: 'ACID vs BASE',
  assumes: 'Basic system design',
  chapters: [{ slug: 'all-or-nothing-vs-converge', title: 'All-or-nothing vs converge later', load: () => import('./chapters/01-all-or-nothing-vs-converge') }],
});
