import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.batching',
  title: 'Batching requests',
  assumes: 'an LLM served on a GPU; request lengths are illustrative',
  chapters: [{ slug: 'static-vs-continuous', title: 'Static vs continuous batching', load: () => import('./chapters/01-static-vs-continuous') }],
});
