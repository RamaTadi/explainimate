import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.chat-delivery-and-presence',
  title: "Chat delivery, ordering and presence",
  assumes: "a messaging app with phone clients",
  chapters: [{ slug: 'sent-delivered-read', title: 'Sent, delivered, read', load: () => import('./chapters/01-sent-delivered-read') }],
});
