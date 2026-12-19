import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.rlhf',
  title: 'RLHF: learning from human preferences',
  assumes: 'instruction tuning',
  chapters: [{ slug: 'preference-loop', title: 'Humans rank, a model learns, the policy shifts', load: () => import('./chapters/01-preference-loop') }],
});
