import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.ppo-in-rlhf',
  title: 'Policy optimisation step (PPO) and the KL penalty',
  assumes: 'reward models and policy-gradient reinforcement learning',
  chapters: [{ slug: 'kl-leash', title: 'Chasing reward on a leash', load: () => import('./chapters/01-kl-leash') }],
});
