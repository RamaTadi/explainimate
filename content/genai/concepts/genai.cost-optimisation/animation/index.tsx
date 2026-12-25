import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.cost-optimisation',
  title: 'Cost optimisation',
  assumes: 'token pricing, prompt caching and model selection',
  chapters: [{ slug: 'shrink-the-bill', title: 'Shrink the bill, lever by lever', load: () => import('./chapters/01-shrink-the-bill') }],
});
