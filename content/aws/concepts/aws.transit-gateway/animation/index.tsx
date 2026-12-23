import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.transit-gateway',
  title: 'Transit Gateway: hub-and-spoke connectivity',
  assumes: 'VPC peering and Site-to-Site VPN',
  chapters: [{ slug: 'mesh-to-hub', title: 'From a mesh to a hub', load: () => import('./chapters/01-mesh-to-hub') }],
});
