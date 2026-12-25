import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.iid-assumption',
  title: 'The i.i.d. assumption and time-aware splits',
  assumes: 'basic supervised learning',
  chapters: [{ slug: 'past-before-future', title: 'Past before future', load: () => import('./chapters/01-past-before-future') }],
});
