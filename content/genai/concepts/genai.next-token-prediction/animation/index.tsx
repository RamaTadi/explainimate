import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.next-token-prediction',
  title: "An LLM predicts the next token",
  assumes: "what an LLM is",
  chapters: [{ slug: 'one-token-at-a-time', title: "One token at a time", load: () => import('./chapters/01-one-token-at-a-time') }],
});
