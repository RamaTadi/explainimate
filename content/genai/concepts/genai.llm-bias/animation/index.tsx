import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.llm-bias',
  title: 'Bias in LLM outputs',
  assumes: 'next-token prediction and pretraining data',
  chapters: [{ slug: 'swap-the-name', title: 'Swap the name', load: () => import('./chapters/01-swap-the-name') }],
});
