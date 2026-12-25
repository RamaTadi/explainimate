import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.instance-profile',
  title: 'Instance profiles (how an EC2 gets its role)',
  assumes: 'IAM roles; an app using the AWS SDK for Python (boto3)',
  chapters: [{ slug: 'keys-without-keys', title: 'Permissions with no keys in the code', load: () => import('./chapters/01-keys-without-keys') }],
});
