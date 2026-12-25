import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.cqrs-and-event-sourcing',
  title: 'CQRS and event sourcing',
  assumes: 'event-driven services and a database',
  chapters: [{ slug: 'log-and-read-model', title: 'The log and the read model', load: () => import('./chapters/01-log-and-read-model') }],
});
