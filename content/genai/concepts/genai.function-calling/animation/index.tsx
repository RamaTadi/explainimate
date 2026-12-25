import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.function-calling',
  title: 'Function calling / tool use',
  assumes: 'structured output and what an agent is; Python 3 for the code',
  chapters: [{ slug: 'the-round-trip', title: 'The tool-call round trip', load: () => import('./chapters/01-the-round-trip') }],
});
