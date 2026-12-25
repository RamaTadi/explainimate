import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.what-is-cloud',
  title: 'What cloud computing is (IaaS/PaaS/SaaS)',
  assumes: 'You know what a server and an app are; no cloud experience needed',
  chapters: [{ slug: 'rent-dont-own', title: "Rent, don't own", load: () => import('./chapters/01-rent-dont-own') }],
});
