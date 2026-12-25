import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.cross-attention',
  title: 'Cross-attention',
  assumes: 'an encoder-decoder transformer; Python 3 for the code',
  chapters: [{ slug: 'looking-at-the-source', title: 'Looking at the source while writing', load: () => import('./chapters/01-looking-at-the-source') }],
});
