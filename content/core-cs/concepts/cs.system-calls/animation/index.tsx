import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.system-calls',
  title: 'System calls',
  assumes: 'A general-purpose OS such as Linux, Windows or macOS; Python 3 for the example',
  chapters: [{ slug: 'a-read-round-trip', title: 'A read, there and back', load: () => import('./chapters/01-a-read-round-trip') }],
});
