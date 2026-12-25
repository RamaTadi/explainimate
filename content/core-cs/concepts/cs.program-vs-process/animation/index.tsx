import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.program-vs-process',
  title: 'Program vs process',
  assumes: 'A general-purpose OS such as Linux, Windows or macOS',
  chapters: [{ slug: 'from-file-to-running', title: 'From file to running', load: () => import('./chapters/01-from-file-to-running') }],
});
