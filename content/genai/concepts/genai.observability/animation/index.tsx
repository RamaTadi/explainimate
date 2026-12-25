import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.observability',
  title: 'Logging, tracing and monitoring',
  assumes: 'a typical LLM app architecture; Python 3 for the code',
  chapters: [{ slug: 'trace-one-request', title: 'Trace one request', load: () => import('./chapters/01-trace-one-request') }],
});
