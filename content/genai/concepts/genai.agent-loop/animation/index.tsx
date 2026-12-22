import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.agent-loop',
  title: 'The agent loop: think, act, observe',
  assumes: 'function calling; Python 3 for the code',
  chapters: [{ slug: 'think-act-observe', title: 'Think, act, observe, repeat', load: () => import('./chapters/01-think-act-observe') }],
});
