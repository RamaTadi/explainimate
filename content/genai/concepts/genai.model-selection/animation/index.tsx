import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.model-selection',
  title: 'Choosing a model size and capability',
  assumes: 'token pricing; what model size (parameter count) means',
  chapters: [{ slug: 'good-enough', title: 'The cheapest model that clears the bar', load: () => import('./chapters/01-good-enough') }],
});
