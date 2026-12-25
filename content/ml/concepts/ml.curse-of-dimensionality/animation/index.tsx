import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.curse-of-dimensionality',
  title: 'Curse of dimensionality',
  assumes: 'basic supervised learning',
  chapters: [{ slug: 'space-gets-empty', title: 'The space gets empty', load: () => import('./chapters/01-space-gets-empty') }],
});
