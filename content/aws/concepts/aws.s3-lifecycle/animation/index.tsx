import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.s3-lifecycle',
  title: 'S3 lifecycle rules',
  assumes: 'S3 storage classes (Standard, Standard-IA, Glacier)',
  chapters: [{ slug: 'rules-on-a-calendar', title: 'Rules on a calendar', load: () => import('./chapters/01-rules-on-a-calendar') }],
});
