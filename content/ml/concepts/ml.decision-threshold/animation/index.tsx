import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.decision-threshold',
  title: 'Decision threshold and the precision-recall tradeoff',
  assumes: 'a binary classifier that outputs scores between 0 and 1',
  chapters: [{ slug: 'slide-the-cutoff', title: 'Slide the cut-off, trade precision for recall', load: () => import('./chapters/01-slide-the-cutoff') }],
});
