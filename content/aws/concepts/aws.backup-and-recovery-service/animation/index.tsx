import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.backup-and-recovery-service',
  title: 'AWS Backup and centralised backups',
  assumes: 'Basic AWS: EBS, RDS, S3 and DynamoDB; RTO and RPO',
  chapters: [{ slug: 'one-plan', title: 'One plan for every backup', load: () => import('./chapters/01-one-plan') }],
});
