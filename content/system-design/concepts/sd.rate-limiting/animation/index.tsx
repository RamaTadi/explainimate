import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.rate-limiting',
  title: 'Rate limiting: why and where',
  assumes: 'HTTP APIs behind a reverse proxy',
  chapters: [{ slug: 'too-many-requests', title: 'Too many requests', load: () => import('./chapters/01-too-many-requests') }],
});
