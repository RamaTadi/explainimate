import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.elb-overview',
  title: "Elastic Load Balancing (and vertical vs horizontal scaling)",
  assumes: "EC2 instances in subnets across Availability Zones",
  chapters: [{ slug: 'spread-the-load', title: "Spread the load", load: () => import('./chapters/01-spread-the-load') }],
});
