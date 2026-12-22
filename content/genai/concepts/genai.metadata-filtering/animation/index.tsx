import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.metadata-filtering',
  title: 'Metadata filtering',
  assumes: 'vector databases and vector search; Python 3',
  chapters: [{ slug: 'narrow-then-search', title: 'Narrow, then search', load: () => import('./chapters/01-narrow-then-search') }],
});
