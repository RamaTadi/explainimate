import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.jit-compilation',
  title: 'JIT compilation and bytecode',
  assumes: 'Java on the standard JVM; thresholds are illustrative',
  chapters: [{ slug: 'hot-code-gets-compiled', title: 'Hot code gets compiled', load: () => import('./chapters/01-hot-code-gets-compiled') }],
});
