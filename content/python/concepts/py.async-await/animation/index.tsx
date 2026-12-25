import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.async-await',
  title: 'async def, await and gather',
  assumes: 'Python 3',
  chapters: [{ slug: 'await-vs-gather', title: 'One after another, or together', load: () => import('./chapters/01-await-vs-gather') }],
});
