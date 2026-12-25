import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.kv-cache',
  title: 'KV cache',
  assumes: 'decoder-only transformer inference; Python 3 for the arithmetic',
  chapters: [{ slug: 'store-what-never-changes', title: 'Store what never changes', load: () => import('./chapters/01-store-what-never-changes') }],
});
