import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.token-costs',
  title: 'Tokens, pricing and counting',
  assumes: 'what a token is',
  chapters: [{ slug: 'the-token-meter', title: 'The token meter', load: () => import('./chapters/01-the-token-meter') }],
});
