import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.cost-optimization',
  title: 'Cost optimisation levers, Cost Explorer, Budgets and tagging',
  assumes: 'Basic AWS: EC2 pricing models, S3, tags',
  chapters: [{ slug: 'shrinking-bill', title: 'The shrinking bill', load: () => import('./chapters/01-shrinking-bill') }],
});
