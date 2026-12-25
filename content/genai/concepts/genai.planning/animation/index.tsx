import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.planning',
  title: 'Planning and task decomposition',
  assumes: 'the agent loop',
  chapters: [{ slug: 'plan-and-replan', title: 'Plan, execute, re-plan', load: () => import('./chapters/01-plan-and-replan') }],
});
