import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.attention-cost',
  title: 'Attention cost grows with length',
  assumes: 'standard (full) self-attention; Python 3 for the code',
  chapters: [{ slug: 'n-squared', title: 'Twice the tokens, four times the work', load: () => import('./chapters/01-n-squared') }],
});
