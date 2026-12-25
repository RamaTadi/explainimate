import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.bootstrapping',
  title: 'Booting: from power-on to a running OS',
  assumes: 'A typical PC or laptop',
  chapters: [{ slug: 'a-relay-of-programs', title: 'A relay of programs', load: () => import('./chapters/01-a-relay-of-programs') }],
});
