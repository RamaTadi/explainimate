import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.react-pattern',
  title: 'ReAct pattern',
  assumes: 'the agent loop and chain-of-thought prompting',
  chapters: [{ slug: 'thought-action-observation', title: 'Thought, action, observation', load: () => import('./chapters/01-thought-action-observation') }],
});
