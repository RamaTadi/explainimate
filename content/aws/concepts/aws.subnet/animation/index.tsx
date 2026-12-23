import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.subnet',
  title: 'Subnets (public vs private)',
  assumes: 'a VPC and Availability Zones',
  chapters: [{ slug: 'carving-the-vpc', title: 'Carving the VPC into subnets', load: () => import('./chapters/01-carving-the-vpc') }],
});
