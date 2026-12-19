import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.transformer-block',
  title: 'The transformer block and stacking layers',
  assumes: 'a decoder-only (GPT-style) transformer; Python-style sketch for the code',
  chapters: [{ slug: 'one-forward-pass', title: 'One forward pass, block by block', load: () => import('./chapters/01-one-forward-pass') }],
});
