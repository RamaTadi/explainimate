import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.lambda-vs-kappa',
  title: 'Lambda vs Kappa architecture',
  assumes: 'batch and stream processing',
  chapters: [{ slug: 'two-paths-or-one', title: 'Two paths or one', load: () => import('./chapters/01-two-paths-or-one') }],
});
