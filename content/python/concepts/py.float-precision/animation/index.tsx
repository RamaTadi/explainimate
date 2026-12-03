import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.float-precision',
  title: "Why 0.1 + 0.2 != 0.3",
  assumes: 'Python 3',
  chapters: [{ slug: 'binary-fractions', title: "Binary fractions get rounded", load: () => import('./chapters/01-binary-fractions') }],
});
