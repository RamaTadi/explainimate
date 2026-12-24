import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.iqr-outliers',
  title: "Drop outlier rows with the IQR rule",
  assumes: 'Python 3 with pandas',
  chapters: [{ slug: 'build-the-fences', title: "Drop outlier rows with the IQR rule", load: () => import('./chapters/01-build-the-fences') }],
});
