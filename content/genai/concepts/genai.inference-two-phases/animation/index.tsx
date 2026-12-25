import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.inference-two-phases',
  title: 'Prefill and decode',
  assumes: 'an LLM running on a GPU',
  chapters: [{ slug: 'parallel-then-one-by-one', title: 'The prompt in parallel, then one token at a time', load: () => import('./chapters/01-parallel-then-one-by-one') }],
});
