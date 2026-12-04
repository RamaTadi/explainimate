import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.dict-set-comprehensions',
  title: "Dict and set comprehensions",
  assumes: 'Python 3',
  chapters: [{ slug: 'same-pipeline-in-braces', title: "The same pipeline, in braces", load: () => import('./chapters/01-same-pipeline-in-braces') }],
});
