import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.data-flywheel',
  title: 'The user feedback loop',
  assumes: 'logging and tracing an LLM app',
  chapters: [{ slug: 'turn-the-wheel', title: 'Use, feedback, review, improve', load: () => import('./chapters/01-turn-the-wheel') }],
});
