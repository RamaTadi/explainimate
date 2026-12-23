import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.region',
  title: 'Regions',
  assumes: 'Cloud computing means renting servers in a provider\'s data centres',
  chapters: [{ slug: 'pick-a-place', title: 'Pick a place in the world', load: () => import('./chapters/01-pick-a-place') }],
});
