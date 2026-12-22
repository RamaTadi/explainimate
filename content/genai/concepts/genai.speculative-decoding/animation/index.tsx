import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.speculative-decoding',
  title: 'Speculative decoding',
  assumes: 'LLM decoding that picks the most likely token; acceptance numbers are illustrative',
  chapters: [{ slug: 'draft-then-verify', title: 'Draft cheaply, verify in one pass', load: () => import('./chapters/01-draft-then-verify') }],
});
