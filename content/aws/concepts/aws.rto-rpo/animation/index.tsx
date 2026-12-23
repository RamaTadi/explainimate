import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.rto-rpo',
  title: 'RTO and RPO',
  assumes: 'Basic AWS: a database in one Availability Zone',
  chapters: [{ slug: 'disaster-timeline', title: 'The disaster timeline', load: () => import('./chapters/01-disaster-timeline') }],
});
