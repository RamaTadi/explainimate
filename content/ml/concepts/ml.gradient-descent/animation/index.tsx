import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.gradient-descent',
  title: 'Gradient descent',
  assumes: 'high-school algebra and the idea of a slope; Python 3 for the code',
  chapters: [{ slug: 'downhill-by-the-slope', title: 'Downhill by the slope', load: () => import('./chapters/01-downhill-by-the-slope') }],
});
