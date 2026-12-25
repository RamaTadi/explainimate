import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.outliers-and-noise',
  title: "Data quality: noise, outliers, bad labels",
  assumes: 'high-school algebra',
  chapters: [{ slug: 'one-point-drags', title: "One point drags the line", load: () => import('./chapters/01-one-point-drags') }],
});
