import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.foundation-models',
  title: "Foundation models, open vs closed models",
  assumes: "what an LLM is",
  chapters: [{ slug: 'one-base-many-uses', title: "One base, many uses", load: () => import('./chapters/01-one-base-many-uses') }],
});
