import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.ec2-access-and-ips',
  title: 'Key pairs, SSH, public IP vs Elastic IP',
  assumes: 'what an EC2 instance is; what an IP address is',
  chapters: [{ slug: 'an-address-that-stays', title: 'An address that stays', load: () => import('./chapters/01-an-address-that-stays') }],
});
