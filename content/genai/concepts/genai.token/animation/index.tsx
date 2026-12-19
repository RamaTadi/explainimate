import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.token',
  title: "What is a token",
  assumes: "what an LLM is",
  chapters: [{ slug: 'chunks-not-words', title: "Chunks, not words", load: () => import('./chapters/01-chunks-not-words') }],
});
