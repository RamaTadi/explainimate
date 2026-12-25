import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.image-as-tokens',
  title: 'How images become tokens (vision transformer)',
  assumes: 'multimodal models and the transformer block; Python 3 with NumPy for the code',
  chapters: [{ slug: 'patches-to-tokens', title: 'Patches become tokens', load: () => import('./chapters/01-patches-to-tokens') }],
});
