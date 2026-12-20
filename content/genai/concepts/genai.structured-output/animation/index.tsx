import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.structured-output',
  title: 'JSON mode and structured outputs',
  assumes: 'an LLM API call; Python 3 for the code',
  chapters: [{ slug: 'text-to-data', title: 'From text to data', load: () => import('./chapters/01-text-to-data') }],
});
