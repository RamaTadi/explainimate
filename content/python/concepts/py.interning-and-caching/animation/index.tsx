import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.interning-and-caching',
  title: "`is` vs `==`: identity and equality",
  assumes: 'Python 3',
  chapters: [{ slug: 'shared-small-numbers', title: "Equal values vs the same object", load: () => import('./chapters/01-shared-small-numbers') }],
});
