import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.sli-slo-sla',
  title: 'SLI, SLO, SLA, error budget',
  assumes: 'Metrics, alerts and availability percentages',
  chapters: [{ slug: 'spend-the-budget', title: 'Measure, target, promise, budget', load: () => import('./chapters/01-spend-the-budget') }],
});
