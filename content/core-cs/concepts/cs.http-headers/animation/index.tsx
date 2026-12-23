import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.http-headers',
  title: 'HTTP headers that matter',
  assumes: 'An HTTP request has a method, a path, headers and an optional body',
  chapters: [{ slug: 'one-header-at-a-time', title: 'One header at a time', load: () => import('./chapters/01-one-header-at-a-time') }],
});
