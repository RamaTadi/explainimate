import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.stateless-services-horizontal-scaling',
  title: 'Stateless vs stateful services (and sticky sessions)',
  assumes: 'web servers behind a load balancer',
  chapters: [{ slug: 'where-the-session-lives', title: 'Where the session lives', load: () => import('./chapters/01-where-the-session-lives') }],
});
