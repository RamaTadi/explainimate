import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.validate-quarantine-rows',
  title: "Validate rows and set the bad ones aside with a reason",
  assumes: 'Python 3',
  chapters: [{ slug: 'check-each-row', title: "Validate rows and set the bad ones aside with a reason", load: () => import('./chapters/01-check-each-row') }],
});
