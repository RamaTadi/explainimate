import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.seat-hold-reservation',
  title: "Reservation holds with expiry",
  assumes: "a ticket-booking app backed by a SQL database",
  chapters: [{ slug: 'hold-then-confirm', title: 'Hold, then confirm or expire', load: () => import('./chapters/01-hold-then-confirm') }],
});
