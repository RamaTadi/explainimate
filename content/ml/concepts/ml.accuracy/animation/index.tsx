import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.accuracy',
  title: 'Accuracy and when it misleads',
  assumes: 'binary classification',
  chapters: [{ slug: 'ninety-nine-percent', title: '99% accurate, 0 sick patients found', load: () => import('./chapters/01-ninety-nine-percent') }],
});
