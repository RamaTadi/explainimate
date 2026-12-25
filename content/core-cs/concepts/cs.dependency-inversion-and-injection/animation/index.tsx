import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.dependency-inversion-and-injection',
  title: 'D: Dependency inversion and injection',
  assumes: 'Python 3 classes and interfaces',
  chapters: [{ slug: 'pass-it-in', title: 'Pass it in', load: () => import('./chapters/01-pass-it-in') }],
});
