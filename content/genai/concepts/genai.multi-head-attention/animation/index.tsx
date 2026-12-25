import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.multi-head-attention',
  title: 'Multi-head attention',
  assumes: 'Queries, keys and values',
  chapters: [{ slug: 'several-heads', title: 'Several heads, several relations', load: () => import('./chapters/01-several-heads') }],
});
