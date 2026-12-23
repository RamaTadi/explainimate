import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.edge-location',
  title: 'Edge locations and the global network',
  assumes: 'Regions contain Availability Zones, where your servers run',
  chapters: [{ slug: 'where-users-enter', title: 'Where users enter', load: () => import('./chapters/01-where-users-enter') }],
});
