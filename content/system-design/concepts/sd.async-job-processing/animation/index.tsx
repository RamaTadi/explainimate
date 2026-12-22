import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.async-job-processing',
  title: 'Background jobs and workers',
  assumes: 'a message queue with producers and consumers',
  chapters: [{ slug: 'reply-now-work-later', title: 'Reply now, work later', load: () => import('./chapters/01-reply-now-work-later') }],
});
