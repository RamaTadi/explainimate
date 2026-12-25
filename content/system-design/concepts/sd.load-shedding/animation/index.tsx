import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.load-shedding',
  title: 'Load shedding',
  assumes: 'A web service with request queues and client timeouts',
  chapters: [{ slug: 'drop-to-survive', title: 'Drop to survive', load: () => import('./chapters/01-drop-to-survive') }],
});
