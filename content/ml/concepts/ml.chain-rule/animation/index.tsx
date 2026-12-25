import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.chain-rule',
  title: 'Chain rule and computation graphs',
  assumes: 'high-school algebra and the idea of a slope (derivative)',
  chapters: [{ slug: 'slopes-multiply', title: 'Slopes multiply along the path', load: () => import('./chapters/01-slopes-multiply') }],
});
