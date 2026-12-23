import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.abstract-class-vs-interface',
  title: 'Abstract class vs interface',
  assumes: 'Java-style classes; Python abc module plays both roles',
  chapters: [{ slug: 'shared-code-vs-contract', title: 'Shared code vs a pure contract', load: () => import('./chapters/01-shared-code-vs-contract') }],
});
