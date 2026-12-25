import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.linux-process-commands',
  title: 'Linux process commands: ps, top, kill',
  assumes: 'Linux with a shell',
  chapters: [{ slug: 'find-and-stop', title: 'Find it, then stop it', load: () => import('./chapters/01-find-and-stop') }],
});
