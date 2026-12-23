import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.s3-durability',
  title: 'S3 durability vs availability and consistency',
  assumes: 'S3 buckets and objects; a Region has several Availability Zones',
  chapters: [{ slug: 'safe-vs-reachable', title: 'Safe vs reachable', load: () => import('./chapters/01-safe-vs-reachable') }],
});
