import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.cidr-in-vpc',
  title: 'Planning VPC CIDR ranges',
  assumes: 'a VPC and CIDR notation',
  chapters: [{ slug: 'slicing-a-slash-16', title: 'Slicing a /16', load: () => import('./chapters/01-slicing-a-slash-16') }],
});
