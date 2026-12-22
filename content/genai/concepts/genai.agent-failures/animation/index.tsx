import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.agent-failures',
  title: 'Why agents fail, human approval and limiting damage',
  assumes: 'the agent loop (think, act, observe); no code needed',
  chapters: [{ slug: 'stuck-and-spending', title: 'Stuck, spending and the guards that stop it', load: () => import('./chapters/01-stuck-and-spending') }],
});
