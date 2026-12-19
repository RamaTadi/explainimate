import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.tokenization',
  title: "Tokenization: text to token ids",
  assumes: "what a token is",
  chapters: [{ slug: 'text-to-ids', title: "Text to token ids", load: () => import('./chapters/01-text-to-ids') }],
});
