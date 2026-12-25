import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.naive-bayes',
  title: 'Naive Bayes',
  assumes: "Bayes' rule: posterior = likelihood × prior / evidence",
  chapters: [{ slug: 'a-running-product', title: 'One word at a time', load: () => import('./chapters/01-a-running-product') }],
});
