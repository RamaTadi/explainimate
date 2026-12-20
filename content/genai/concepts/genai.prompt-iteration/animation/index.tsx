import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.prompt-iteration',
  title: 'Iterating and testing prompts',
  assumes: 'how to structure a prompt; Python 3 for the code',
  chapters: [{ slug: 'before-after-table', title: 'Before and after, on a test set', load: () => import('./chapters/01-before-after-table') }],
});
