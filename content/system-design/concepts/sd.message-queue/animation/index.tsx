import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.message-queue',
  title: "Message queue",
  assumes: "A web app with a background worker",
  chapters: [{ slug: 'put-it-in-line', title: "Put it in line", load: () => import('./chapters/01-put-it-in-line') }],
});
