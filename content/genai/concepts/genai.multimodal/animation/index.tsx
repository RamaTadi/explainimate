import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.multimodal',
  title: 'Multimodal models',
  assumes: 'what an embedding is and that an LLM reads a sequence of token vectors',
  chapters: [{ slug: 'one-shared-sequence', title: 'One shared sequence', load: () => import('./chapters/01-one-shared-sequence') }],
});
