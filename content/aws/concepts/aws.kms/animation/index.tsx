import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.kms',
  title: 'KMS keys and encrypting at rest',
  assumes: 'AWS IAM policies',
  chapters: [{ slug: 'the-key-never-leaves', title: 'The key never leaves KMS', load: () => import('./chapters/01-the-key-never-leaves') }],
});
