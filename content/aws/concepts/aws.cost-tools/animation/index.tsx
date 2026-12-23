import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.cost-tools',
  title: 'Cost Explorer, Budgets and tagging',
  assumes: 'Basic AWS: resources, billing, cost levers',
  chapters: [{ slug: 'whose-bill', title: 'Whose bill is it?', load: () => import('./chapters/01-whose-bill') }],
});
