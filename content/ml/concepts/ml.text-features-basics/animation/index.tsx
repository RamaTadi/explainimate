import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.text-features-basics',
  title: 'Text to numbers: bag of words and TF-IDF',
  assumes: 'features as columns of numbers; logarithms as "how many times ×"',
  chapters: [{ slug: 'count-then-weigh', title: 'Count, then weigh', load: () => import('./chapters/01-count-then-weigh') }],
});
