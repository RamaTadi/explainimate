import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.context-management',
  title: 'Managing conversation context: truncate, summarise, retrieve',
  assumes: 'stateless chat calls and the context window; Python 3 for the code',
  chapters: [{ slug: 'three-ways-to-fit', title: 'Three ways to fit a long chat', load: () => import('./chapters/01-three-ways-to-fit') }],
});
