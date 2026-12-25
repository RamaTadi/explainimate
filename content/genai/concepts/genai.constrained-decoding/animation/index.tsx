import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.constrained-decoding',
  title: 'Constrained decoding for guaranteed formats',
  assumes: 'logits and softmax, structured outputs; Python 3 for the code',
  chapters: [{ slug: 'mask-invalid-tokens', title: 'Mask the invalid tokens', load: () => import('./chapters/01-mask-invalid-tokens') }],
});
