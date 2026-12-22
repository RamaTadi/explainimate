import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.response-caching',
  title: 'Response and semantic caching',
  assumes: 'an LLM app backend and cosine similarity; Python 3 for the code',
  chapters: [{ slug: 'hit-or-miss', title: 'Hit or miss', load: () => import('./chapters/01-hit-or-miss') }],
});
