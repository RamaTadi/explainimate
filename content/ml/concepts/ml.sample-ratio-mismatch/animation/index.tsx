import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.sample-ratio-mismatch',
  title: 'Sample ratio mismatch and guardrail metrics',
  assumes: 'A/B tests and significance tests',
  chapters: [{ slug: 'split-came-out-wrong', title: 'The 50/50 split came out 53/47', load: () => import('./chapters/01-split-came-out-wrong') }],
});
