import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.nat-gateway',
  title: 'NAT gateway',
  assumes: 'internet gateways, route tables and NAT',
  chapters: [{ slug: 'out-but-not-in', title: 'Out, but not in', load: () => import('./chapters/01-out-but-not-in') }],
});
