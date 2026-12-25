import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.multiclass-metrics',
  title: 'Multi-class metrics: macro, micro, weighted',
  assumes: 'multi-class classification, one label per example',
  chapters: [{ slug: 'three-averages', title: 'Three ways to average per-class scores', load: () => import('./chapters/01-three-averages') }],
});
