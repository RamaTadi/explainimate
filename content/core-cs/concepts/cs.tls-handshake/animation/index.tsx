import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.tls-handshake',
  title: 'TLS handshake and HTTPS',
  assumes: 'HTTPS over TCP, modern TLS',
  chapters: [{ slug: 'handshake', title: 'Hello, prove it, then encrypt', load: () => import('./chapters/01-handshake') }],
});
