import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.oob-error',
  title: 'Out-of-bag error',
  assumes: 'bagging and bootstrap samples',
  chapters: [{ slug: 'the-rows-left-out', title: 'The rows left out', load: () => import('./chapters/01-the-rows-left-out') }],
});
