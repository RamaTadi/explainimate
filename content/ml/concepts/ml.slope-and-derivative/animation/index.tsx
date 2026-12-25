import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.slope-and-derivative',
  title: 'Slope, derivative and gradient',
  assumes: 'high-school algebra; Python 3 for the code',
  chapters: [{ slug: 'tangent-and-downhill', title: 'Tangents, and which way is downhill', load: () => import('./chapters/01-tangent-and-downhill') }],
});
