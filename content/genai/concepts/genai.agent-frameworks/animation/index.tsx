import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.agent-frameworks',
  title: 'Orchestration frameworks (LangChain-style)',
  assumes: 'the agent loop; Python 3 for the code',
  chapters: [{ slug: 'loop-vs-framework', title: 'Your loop vs a framework', load: () => import('./chapters/01-loop-vs-framework') }],
});
