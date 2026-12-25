import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.stateless-conversation',
  title: 'Statelessness and conversation history',
  assumes: 'chat roles and the context window; Python 3 for the code',
  chapters: [{ slug: 'resend-everything', title: 'Every call re-sends the history', load: () => import('./chapters/01-resend-everything') }],
});
