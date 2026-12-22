import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.paged-attention',
  title: 'Paged KV cache (PagedAttention)',
  assumes: 'LLM serving with a KV cache and batching; block counts are illustrative',
  chapters: [{ slug: 'blocks-on-demand', title: 'Blocks on demand instead of worst-case reservations', load: () => import('./chapters/01-blocks-on-demand') }],
});
