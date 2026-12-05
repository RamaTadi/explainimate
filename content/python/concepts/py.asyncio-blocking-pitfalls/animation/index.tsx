import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.asyncio-blocking-pitfalls',
  title: 'Never block the event loop',
  assumes: 'Python 3',
  chapters: [{ slug: 'frozen-loop', title: 'One blocking call freezes everyone', load: () => import('./chapters/01-frozen-loop') }],
});
