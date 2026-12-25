import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.top-k-top-p',
  title: 'Top-k and top-p (nucleus) sampling',
  assumes: 'sampling from next-token probabilities and temperature; Python 3 for the code',
  chapters: [{ slug: 'cut-the-tail', title: 'Cut the tail', load: () => import('./chapters/01-cut-the-tail') }],
});
