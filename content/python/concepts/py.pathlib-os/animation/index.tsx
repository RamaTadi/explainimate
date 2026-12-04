import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.pathlib-os',
  title: 'Paths: pathlib and os',
  assumes: 'Python 3',
  chapters: [{ slug: 'a-path-you-can-ask', title: 'A path you can ask questions', load: () => import('./chapters/01-a-path-you-can-ask') }],
});
