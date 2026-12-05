import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.bytecode-and-pyc',
  title: 'Source to bytecode to execution',
  assumes: 'Python 3',
  chapters: [{ slug: 'compile-cache-execute', title: 'Compile, cache, execute', load: () => import('./chapters/01-compile-cache-execute') }],
});
