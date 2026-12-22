import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.agent-eval',
  title: 'Evaluating agents',
  assumes: 'an LLM agent that calls tools in a loop; Python 3 for the code',
  chapters: [{ slug: 'outcome-and-trajectory', title: 'Outcome, trajectory and repeated runs', load: () => import('./chapters/01-outcome-and-trajectory') }],
});
