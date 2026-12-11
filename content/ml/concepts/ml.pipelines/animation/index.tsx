import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.pipelines',
  title: 'Preprocessing pipelines (fit on train only)',
  assumes: 'data leakage and feature scaling',
  chapters: [{ slug: 'fit-on-train-only', title: 'Fit on train, transform everything', load: () => import('./chapters/01-fit-on-train-only') }],
});
