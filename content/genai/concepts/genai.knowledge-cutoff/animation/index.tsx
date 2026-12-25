import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.knowledge-cutoff',
  title: 'Knowledge cutoff and stale knowledge',
  assumes: 'how an LLM is pretrained on text; Python 3 for the code',
  chapters: [{ slug: 'frozen-in-time', title: 'Frozen at the cutoff', load: () => import('./chapters/01-frozen-in-time') }],
});
