import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.global-vs-regional',
  title: 'Global, regional and AZ-scoped services',
  assumes: 'A Region contains several Availability Zones (AZs)',
  chapters: [{ slug: 'where-each-service-lives', title: 'Where each service lives', load: () => import('./chapters/01-where-each-service-lives') }],
});
