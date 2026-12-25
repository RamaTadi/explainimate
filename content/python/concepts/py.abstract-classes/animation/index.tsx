import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.abstract-classes',
  title: 'Abstract base classes',
  assumes: 'Python 3',
  chapters: [{ slug: 'a-rule-for-subclasses', title: 'A rule for subclasses', load: () => import('./chapters/01-a-rule-for-subclasses') }],
});
