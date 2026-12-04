import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.descriptors',
  title: "Descriptors and attribute lookup",
  assumes: 'Python 3',
  chapters: [{ slug: 'lookup-calls-get', title: "How attribute lookup calls __get__", load: () => import('./chapters/01-lookup-calls-get') }],
});
