import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.notification-pipeline',
  title: "Notification pipelines",
  assumes: "a product sending push, email and SMS notifications",
  chapters: [{ slug: 'event-to-inbox', title: 'From event to phone', load: () => import('./chapters/01-event-to-inbox') }],
});
