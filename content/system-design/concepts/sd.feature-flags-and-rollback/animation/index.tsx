import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.feature-flags-and-rollback',
  title: 'Feature flags and rollbacks',
  assumes: 'web applications',
  chapters: [{ slug: 'flip-the-switch', title: 'Flip the switch', load: () => import('./chapters/01-flip-the-switch') }],
});
