import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.ab-interference',
  title: 'Interference and network effects in experiments',
  assumes: 'an online A/B test',
  chapters: [{ slug: 'spillover', title: 'When treated users touch the control group', load: () => import('./chapters/01-spillover') }],
});
