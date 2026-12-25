import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.reasoning-models',
  title: 'Reasoning ("thinking") models',
  assumes: 'chain-of-thought prompting',
  chapters: [{ slug: 'think-first', title: 'Think first, then answer', load: () => import('./chapters/01-think-first') }],
});
