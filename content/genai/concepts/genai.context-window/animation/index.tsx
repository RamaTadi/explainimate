import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.context-window',
  title: 'Context window',
  assumes: 'what a token is; Python 3 for the code',
  chapters: [{ slug: 'a-fixed-window', title: 'A fixed window of tokens', load: () => import('./chapters/01-a-fixed-window') }],
});
