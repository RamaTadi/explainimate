import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.max-tokens-stop',
  title: 'Max tokens, stop sequences and penalties',
  assumes: 'an LLM API call (request, response, finish reason)',
  chapters: [{ slug: 'inside-the-loop', title: 'Inside the generation loop', load: () => import('./chapters/01-inside-the-loop') }],
});
