import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.pythonic-idioms',
  title: 'Pythonic idioms',
  assumes: 'Python 3',
  chapters: [{ slug: 'say-what-you-mean', title: 'Say what you mean', load: () => import('./chapters/01-say-what-you-mean') }],
});
