import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.responsible-ai',
  title: 'Fairness, transparency, misuse',
  assumes: 'what bias in LLM outputs is',
  chapters: [{ slug: 'the-wheel', title: 'Five questions, every stage', load: () => import('./chapters/01-the-wheel') }],
});
