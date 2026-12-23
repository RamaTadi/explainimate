import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.vpn-direct-connect',
  title: 'Site-to-site VPN and Direct Connect',
  assumes: 'a VPC and an on-premises data centre',
  chapters: [{ slug: 'tunnel-or-private-line', title: 'A tunnel or a private line', load: () => import('./chapters/01-tunnel-or-private-line') }],
});
