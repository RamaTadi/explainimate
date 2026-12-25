import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.computer-use-agents',
  title: 'Computer-use and browser agents',
  assumes: 'function calling and the agent loop; no code needed',
  chapters: [{ slug: 'screenshot-loop', title: 'Screenshot in, click out', load: () => import('./chapters/01-screenshot-loop') }],
});
