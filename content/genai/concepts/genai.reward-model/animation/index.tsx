import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.reward-model',
  title: 'Reward model and preference data',
  assumes: 'the RLHF pipeline',
  chapters: [{ slug: 'score-the-winner', title: 'Learning to score the preferred answer higher', load: () => import('./chapters/01-score-the-winner') }],
});
