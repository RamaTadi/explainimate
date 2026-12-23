import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.secrets-parameter-store',
  title: 'Secrets Manager vs Parameter Store',
  assumes: 'AWS IAM roles and KMS keys',
  chapters: [{ slug: 'fetch-at-runtime', title: 'Fetch the password at runtime', load: () => import('./chapters/01-fetch-at-runtime') }],
});
