import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.rope-positional',
  title: 'Rotary position embeddings and long context',
  assumes: 'Positional encoding; queries and keys',
  chapters: [{ slug: 'rotate-by-position', title: 'Rotate by position, compare by angle', load: () => import('./chapters/01-rotate-by-position') }],
});
