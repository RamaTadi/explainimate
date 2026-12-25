import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.long-context-limits',
  title: 'Long context and "lost in the middle"',
  assumes: 'what a context window is',
  chapters: [{ slug: 'start-middle-end', title: 'Start, middle and end', load: () => import('./chapters/01-start-middle-end') }],
});
