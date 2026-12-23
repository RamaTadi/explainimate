import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.compiled-vs-interpreted',
  title: 'Compiler vs interpreter',
  assumes: 'general programming; examples in Python-like code',
  chapters: [{ slug: 'translate-once-or-every-time', title: 'Translate once, or every time', load: () => import('./chapters/01-translate-once-or-every-time') }],
});
