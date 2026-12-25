import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.cloudtrail',
  title: 'CloudTrail audit logs',
  assumes: 'IAM users and roles; Python with boto3 for the example',
  chapters: [{ slug: 'who-did-what', title: 'Who did what, and when', load: () => import('./chapters/01-who-did-what') }],
});
