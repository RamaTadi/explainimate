import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.flash-attention',
  title: 'FlashAttention intuition',
  assumes: 'attention running on a GPU; Python 3 for the code',
  chapters: [{ slug: 'tiles-in-fast-memory', title: 'Same answer, fewer trips to slow memory', load: () => import('./chapters/01-tiles-in-fast-memory') }],
});
