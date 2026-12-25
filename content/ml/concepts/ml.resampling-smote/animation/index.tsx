import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.resampling-smote',
  title: 'Over/under-sampling, SMOTE and class weights',
  assumes: 'imbalanced classes',
  chapters: [{ slug: 'copy-drop-or-invent', title: 'Copy, drop or invent', load: () => import('./chapters/01-copy-drop-or-invent') }],
});
