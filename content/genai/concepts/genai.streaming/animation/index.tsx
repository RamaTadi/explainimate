import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.streaming',
  title: 'Streaming responses',
  assumes: 'an LLM API call; Python 3 for the code',
  chapters: [{ slug: 'first-token-fast', title: 'The first token, fast', load: () => import('./chapters/01-first-token-fast') }],
});
