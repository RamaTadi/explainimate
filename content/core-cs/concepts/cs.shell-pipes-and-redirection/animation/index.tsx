import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.shell-pipes-and-redirection',
  title: 'Shell: pipes, redirection, exit codes',
  assumes: 'A Unix shell such as bash on Linux or macOS',
  chapters: [{ slug: 'plumbing', title: 'Shell plumbing', load: () => import('./chapters/01-plumbing') }],
});
