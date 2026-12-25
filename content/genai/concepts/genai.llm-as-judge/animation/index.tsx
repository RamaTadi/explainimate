import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.llm-as-judge',
  title: 'LLM-as-judge',
  assumes: 'why LLM evaluation is hard; Python 3 for the prompt template',
  chapters: [{ slug: 'swap-the-order', title: 'Swap the order, watch the verdict', load: () => import('./chapters/01-swap-the-order') }],
});
