import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.asyncio-event-loop',
  title: "asyncio: coroutines and the event loop",
  assumes: 'Python 3',
  chapters: [{ slug: 'loop-juggles-tasks', title: "One thread, many waiting tasks", load: () => import('./chapters/01-loop-juggles-tasks') }],
});
