import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.prompt-versioning',
  title: 'Versioning prompts and models',
  assumes: 'prompt structure and a typical LLM app architecture; Python 3 for the code',
  chapters: [{ slug: 'versions-and-rollback', title: 'Versions, pins and a rollback switch', load: () => import('./chapters/01-versions-and-rollback') }],
});
