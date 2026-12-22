import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.multi-tenancy',
  title: 'Multi-tenancy and noisy neighbours',
  assumes: 'web applications',
  chapters: [{ slug: 'share-without-hurting', title: 'Share without hurting', load: () => import('./chapters/01-share-without-hurting') }],
});
