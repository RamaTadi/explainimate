import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.online-eval-regression',
  title: 'Regression tests, A/B tests and feedback in production',
  assumes: 'an LLM app in production; Python 3 for the code',
  chapters: [{ slug: 'two-gates', title: 'Two gates: offline suite, then a canary with rollback', load: () => import('./chapters/01-two-gates') }],
});
