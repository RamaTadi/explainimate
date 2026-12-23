import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.smtp-and-ftp',
  title: 'Email (SMTP, IMAP) and FTP',
  assumes: 'TCP connections; DNS maps names to servers',
  chapters: [{ slug: 'push-then-pull', title: 'Push with SMTP, pull with IMAP', load: () => import('./chapters/01-push-then-pull') }],
});
