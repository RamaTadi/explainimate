import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.causal-mask',
  title: 'Causal masking: no peeking ahead',
  assumes: 'a decoder-only (GPT-style) transformer; Python 3 for the code',
  chapters: [{ slug: 'no-peeking', title: 'Hiding the future', load: () => import('./chapters/01-no-peeking') }],
});
