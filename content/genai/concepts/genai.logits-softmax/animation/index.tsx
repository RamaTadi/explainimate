import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.logits-softmax',
  title: 'Logits and softmax',
  assumes: 'a decoder-only LLM; Python 3 for the code',
  chapters: [{ slug: 'scores-to-probabilities', title: 'From scores to next-token probabilities', load: () => import('./chapters/01-scores-to-probabilities') }],
});
