import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.llm-use-cases',
  title: "What LLMs are good and bad at",
  assumes: "what an LLM is",
  chapters: [{ slug: 'good-and-bad-piles', title: "Good fit or weak spot", load: () => import('./chapters/01-good-and-bad-piles') }],
});
