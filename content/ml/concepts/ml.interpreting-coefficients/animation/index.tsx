import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.interpreting-coefficients',
  title: 'Interpreting linear and logistic coefficients',
  assumes: 'linear and logistic regression; e^x and natural logs at a calculator level',
  chapters: [{ slug: 'one-more-unit', title: 'One more unit', load: () => import('./chapters/01-one-more-unit') }],
});
