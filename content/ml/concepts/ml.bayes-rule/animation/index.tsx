import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.bayes-rule',
  title: "Bayes' rule for ML",
  assumes: 'probabilities as fractions; conditional probability P(A | B)',
  chapters: [{ slug: 'a-thousand-people', title: 'A thousand people, one test', load: () => import('./chapters/01-a-thousand-people') }],
});
