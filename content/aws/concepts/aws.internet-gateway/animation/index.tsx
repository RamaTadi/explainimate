import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.internet-gateway',
  title: 'Internet gateway and what makes a subnet public',
  assumes: 'VPC subnets and route tables',
  chapters: [{ slug: 'one-route-makes-it-public', title: 'One route makes it public', load: () => import('./chapters/01-one-route-makes-it-public') }],
});
