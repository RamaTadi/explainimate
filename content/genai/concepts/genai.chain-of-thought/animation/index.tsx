import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.chain-of-thought',
  title: 'Chain-of-thought prompting',
  assumes: 'zero-shot and few-shot prompting; Python 3 for the code',
  chapters: [{ slug: 'scratch-paper', title: 'Writing the steps down', load: () => import('./chapters/01-scratch-paper') }],
});
