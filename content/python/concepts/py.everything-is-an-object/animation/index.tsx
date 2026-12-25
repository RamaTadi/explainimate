import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.everything-is-an-object',
  title: 'Everything is an object; type and class',
  assumes: 'Python 3',
  chapters: [{ slug: 'ask-type-again', title: 'Ask "what is your type?" again and again', load: () => import('./chapters/01-ask-type-again') }],
});
