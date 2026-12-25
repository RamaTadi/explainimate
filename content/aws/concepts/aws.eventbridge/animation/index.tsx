import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.eventbridge',
  title: 'EventBridge event bus and rules',
  assumes: 'Services that emit JSON events',
  chapters: [{ slug: 'route-by-content', title: 'Route by content', load: () => import('./chapters/01-route-by-content') }],
});
