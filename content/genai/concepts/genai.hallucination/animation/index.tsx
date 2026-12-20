import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.hallucination',
  title: 'What is hallucination',
  assumes: 'how an LLM predicts the next token',
  chapters: [{ slug: 'filling-the-shape', title: 'Filling the shape of an answer', load: () => import('./chapters/01-filling-the-shape') }],
});
