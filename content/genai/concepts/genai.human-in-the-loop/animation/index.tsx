import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.human-in-the-loop',
  title: 'Human-in-the-loop and permissions',
  assumes: 'the agent loop; Python 3 for the code',
  chapters: [{ slug: 'approval-gate', title: 'Pause, ask, then act', load: () => import('./chapters/01-approval-gate') }],
});
