import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.dry-kiss-yagni',
  title: 'DRY, KISS and YAGNI',
  assumes: 'Python 3 functions',
  chapters: [{ slug: 'three-rules', title: 'Three everyday rules', load: () => import('./chapters/01-three-rules') }],
});
