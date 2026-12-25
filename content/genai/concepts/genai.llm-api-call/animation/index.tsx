import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.llm-api-call',
  title: 'Anatomy of an LLM API call (max tokens, stop sequences)',
  assumes: 'chat roles (system, user, assistant); Python 3 for the code',
  chapters: [{ slug: 'request-and-response', title: 'One request, one response', load: () => import('./chapters/01-request-and-response') }],
});
