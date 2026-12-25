import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.prompt-caching',
  title: 'Prompt (prefix) caching',
  assumes: 'the KV cache; prefill and decode',
  chapters: [{ slug: 'reuse-the-prefix', title: 'Compute the shared start once', load: () => import('./chapters/01-reuse-the-prefix') }],
});
