import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.prompt',
  title: 'What is a prompt and prompt engineering',
  assumes: 'system, user and assistant messages; Python 3 for the code',
  chapters: [{ slug: 'build-a-better-prompt', title: 'Build a better prompt', load: () => import('./chapters/01-build-a-better-prompt') }],
});
