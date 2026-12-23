import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.privatelink',
  title: 'PrivateLink',
  assumes: 'VPCs, VPC peering and interface endpoints',
  chapters: [{ slug: 'one-service-not-a-network', title: 'One service, not a network', load: () => import('./chapters/01-one-service-not-a-network') }],
});
