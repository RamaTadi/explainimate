import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.data-observability',
  title: 'Monitoring, alerting and observability',
  assumes: 'a daily batch pipeline loading a warehouse table',
  chapters: [{ slug: 'the-silent-drop', title: 'The silent drop', load: () => import('./chapters/01-the-silent-drop') }],
});
