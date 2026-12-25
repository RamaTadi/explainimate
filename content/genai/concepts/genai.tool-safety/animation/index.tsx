import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.tool-safety',
  title: 'Least privilege for tools and agents',
  assumes: 'prompt injection; how a model calls tools (function calling)',
  chapters: [{ slug: 'blast-radius', title: 'Shrink the blast radius', load: () => import('./chapters/01-blast-radius') }],
});
