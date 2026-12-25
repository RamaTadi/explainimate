import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.cors-and-same-origin',
  title: 'Same-origin policy and CORS',
  assumes: 'HTTP requests and responses carry headers; a URL has a scheme, host and port',
  chapters: [{ slug: 'send-yes-read-no', title: 'Send: yes. Read: only if allowed', load: () => import('./chapters/01-send-yes-read-no') }],
});
