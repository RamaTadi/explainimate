import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.type-conversion',
  title: "Converting between types",
  assumes: 'Python 3',
  chapters: [{ slug: 'converting', title: "Turning one type into another", load: () => import('./chapters/01-converting') }],
});
