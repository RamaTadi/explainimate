import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.ec2-overview',
  title: "EC2: virtual servers in the cloud",
  assumes: "Regions and Availability Zones",
  chapters: [{ slug: 'launch-a-server', title: "Launch a server", load: () => import('./chapters/01-launch-a-server') }],
});
