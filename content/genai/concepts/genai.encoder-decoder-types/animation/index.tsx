import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.encoder-decoder-types',
  title: 'Encoder-only, decoder-only, encoder-decoder (and cross-attention)',
  assumes: 'transformer blocks with self-attention',
  chapters: [{ slug: 'three-wirings', title: 'Three ways to wire the same blocks', load: () => import('./chapters/01-three-wirings') }],
});
