import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.decoding-greedy-sampling',
  title: 'Greedy decoding vs sampling (and beam search)',
  assumes: 'logits and softmax (next-token probabilities); Python 3 for the code',
  chapters: [{ slug: 'pick-or-roll', title: 'Pick the tallest or roll the dice', load: () => import('./chapters/01-pick-or-roll') }],
});
