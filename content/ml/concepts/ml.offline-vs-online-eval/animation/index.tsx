import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.offline-vs-online-eval',
  title: 'Offline metrics vs online experiments',
  assumes: 'a recommendation model',
  chapters: [{ slug: 'better-offline-worse-online', title: 'Better offline, worse online', load: () => import('./chapters/01-better-offline-worse-online') }],
});
