import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.static-members',
  title: 'Static vs instance members',
  assumes: 'Python 3 classes; Java, C++ and C# use the static keyword for the same idea',
  chapters: [{ slug: 'one-shared-counter', title: 'One shared counter, separate fields', load: () => import('./chapters/01-one-shared-counter') }],
});
