import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.load-balancer',
  title: 'What a load balancer is',
  assumes: 'web servers scaled out horizontally',
  chapters: [{ slug: 'one-address-many-servers', title: 'One address, many servers', load: () => import('./chapters/01-one-address-many-servers') }],
});
