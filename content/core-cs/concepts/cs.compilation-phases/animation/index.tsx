import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.compilation-phases',
  title: 'Compilation phases (lexing, parsing, codegen)',
  assumes: 'a typical compiled language; instructions are illustrative',
  chapters: [{ slug: 'text-to-instructions', title: 'Text to instructions', load: () => import('./chapters/01-text-to-instructions') }],
});
