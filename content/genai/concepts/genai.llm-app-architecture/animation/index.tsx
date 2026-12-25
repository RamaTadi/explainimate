import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.llm-app-architecture',
  title: 'Typical LLM app architecture (retries, rate limits, fallbacks)',
  assumes: 'calling an LLM through an API; Python 3 for the code',
  chapters: [{ slug: 'one-request-through-the-app', title: 'One request through the app', load: () => import('./chapters/01-one-request-through-the-app') }],
});
