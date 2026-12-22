import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.workflow-vs-agent',
  title: 'Fixed workflows vs autonomous agents',
  assumes: 'what an LLM agent is',
  chapters: [{ slug: 'who-decides', title: 'Who decides the next step?', load: () => import('./chapters/01-who-decides') }],
});
