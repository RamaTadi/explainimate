import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.ensemble-idea',
  title: 'Why ensembles work (wisdom of crowds)',
  assumes: 'bias and variance',
  chapters: [{ slug: 'crowd-of-guessers', title: 'A crowd of guessers', load: () => import('./chapters/01-crowd-of-guessers') }],
});
