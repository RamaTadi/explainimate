import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.what-is-generative-ai',
  title: "What is generative AI",
  assumes: "no prior AI knowledge",
  chapters: [{ slug: 'classify-vs-generate', title: "Classify versus generate", load: () => import('./chapters/01-classify-vs-generate') }],
});
