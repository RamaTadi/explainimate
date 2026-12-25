import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.pay-as-you-go',
  title: 'Pay-as-you-go and elasticity',
  assumes: 'Cloud computing means renting servers over the internet',
  chapters: [{ slug: 'capacity-follows-demand', title: 'Capacity follows demand', load: () => import('./chapters/01-capacity-follows-demand') }],
});
