import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.beam-search',
  title: 'Beam search',
  assumes: 'greedy decoding and sampling; Python 3 for the code',
  chapters: [{ slug: 'keep-the-best-k', title: 'Keep the best k sentences', load: () => import('./chapters/01-keep-the-best-k') }],
});
