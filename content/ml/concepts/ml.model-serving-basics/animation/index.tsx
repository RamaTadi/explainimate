import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.model-serving-basics',
  title: 'Training vs inference; batch vs real-time serving',
  assumes: 'a trained ML model',
  chapters: [{ slug: 'two-phases', title: 'Train once, predict many times', load: () => import('./chapters/01-two-phases') }],
});
