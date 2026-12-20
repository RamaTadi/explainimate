import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.in-context-learning',
  title: 'In-context learning',
  assumes: 'zero-shot and few-shot prompting; weights are a model’s learned numbers',
  chapters: [{ slug: 'learning-without-weights', title: 'Learning without changing weights', load: () => import('./chapters/01-learning-without-weights') }],
});
