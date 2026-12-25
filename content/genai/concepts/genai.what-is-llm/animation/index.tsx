import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.what-is-llm',
  title: "What is a large language model",
  assumes: "what generative AI is",
  chapters: [{ slug: 'text-in-next-word-out', title: "Text in, next word out", load: () => import('./chapters/01-text-in-next-word-out') }],
});
