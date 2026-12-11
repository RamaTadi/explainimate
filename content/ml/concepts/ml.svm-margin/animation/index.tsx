import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.svm-margin',
  title: 'SVM: maximum-margin classifier',
  assumes: 'a linear decision boundary, as in logistic regression',
  chapters: [{ slug: 'the-widest-street', title: 'The widest street', load: () => import('./chapters/01-the-widest-street') }],
});
