import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.query-key-value',
  title: 'Queries, keys and values',
  assumes: 'Self-attention: score, softmax, mix',
  chapters: [{ slug: 'search-and-blend', title: 'Search with a query, blend the values', load: () => import('./chapters/01-search-and-blend') }],
});
