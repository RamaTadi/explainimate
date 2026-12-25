import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.guardrails',
  title: 'Guardrails and content moderation',
  assumes: 'calling an LLM through an API; Python 3 for the code',
  chapters: [{ slug: 'check-in-check-out', title: 'Check in, check out', load: () => import('./chapters/01-check-in-check-out') }],
});
