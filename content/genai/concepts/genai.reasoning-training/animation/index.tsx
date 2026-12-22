import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.reasoning-training',
  title: 'Training reasoning models with reinforcement',
  assumes: 'reasoning models and the policy-gradient idea',
  chapters: [{ slug: 'reward-the-right-chains', title: 'Reward the chains that get it right', load: () => import('./chapters/01-reward-the-right-chains') }],
});
