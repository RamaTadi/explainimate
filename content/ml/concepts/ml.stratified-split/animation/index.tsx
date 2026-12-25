import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.stratified-split',
  title: "Stratified splitting",
  assumes: 'high-school algebra',
  chapters: [{ slug: 'keep-the-mix', title: "Keep the mix in every part", load: () => import('./chapters/01-keep-the-mix') }],
});
