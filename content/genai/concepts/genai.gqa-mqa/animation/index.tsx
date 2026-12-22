import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.gqa-mqa',
  title: 'Grouped-query and multi-query attention',
  assumes: 'transformer inference with a KV cache; the KV cache sizes are illustrative',
  chapters: [{ slug: 'share-keys-and-values', title: 'Keep the queries, share the keys and values', load: () => import('./chapters/01-share-keys-and-values') }],
});
