import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.synthetic-data',
  title: 'Synthetic training data',
  assumes: 'instruction tuning',
  chapters: [{ slug: 'generate-filter', title: 'Generate, filter, and the collapse trap', load: () => import('./chapters/01-generate-filter') }],
});
