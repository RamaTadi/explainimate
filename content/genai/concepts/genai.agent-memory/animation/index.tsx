import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.agent-memory',
  title: 'Short-term and long-term memory',
  assumes: 'the agent loop and vector databases',
  chapters: [{ slug: 'write-and-recall', title: 'Write now, recall later', load: () => import('./chapters/01-write-and-recall') }],
});
