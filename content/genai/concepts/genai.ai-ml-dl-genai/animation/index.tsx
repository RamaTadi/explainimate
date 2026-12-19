import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.ai-ml-dl-genai',
  title: "AI vs ML vs deep learning vs GenAI",
  assumes: "basic idea of supervised learning",
  chapters: [{ slug: 'nested-circles', title: "Four nested circles", load: () => import('./chapters/01-nested-circles') }],
});
