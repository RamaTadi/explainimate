import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.test-time-compute',
  title: 'Test-time compute and best-of-n',
  assumes: 'reasoning models and self-consistency; Python 3 for the code',
  chapters: [{ slug: 'spend-more-at-answer-time', title: 'Spend more when answering', load: () => import('./chapters/01-spend-more-at-answer-time') }],
});
