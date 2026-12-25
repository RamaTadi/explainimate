import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.chat-roles',
  title: 'System, user and assistant messages',
  assumes: 'what a large language model is; Python 3 for the code',
  chapters: [{ slug: 'one-prompt-from-roles', title: 'Three roles, one prompt', load: () => import('./chapters/01-one-prompt-from-roles') }],
});
