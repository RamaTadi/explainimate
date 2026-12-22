import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.monolith-architecture',
  title: 'Monolith',
  assumes: 'web applications',
  chapters: [{ slug: 'one-deployable-box', title: 'One deployable box', load: () => import('./chapters/01-one-deployable-box') }],
});
