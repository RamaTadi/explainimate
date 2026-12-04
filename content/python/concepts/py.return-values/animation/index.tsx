import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.return-values',
  title: 'return, multiple return values',
  assumes: 'Python 3',
  chapters: [{ slug: 'one-tuple-back', title: 'One tuple back', load: () => import('./chapters/01-one-tuple-back') }],
});
